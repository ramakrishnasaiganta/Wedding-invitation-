/**
 * Welcome Wedding — Cloud Functions
 *
 * Security notes:
 *  - A subscription is marked paid ONLY here, after a payment provider
 *    webhook whose signature has been verified server-side. The frontend
 *    can never set payment state (firestore.rules also blocks client
 *    writes to subscriptions).
 *  - Admin access uses custom claims, set only by these functions.
 *
 * Secrets (set via `firebase functions:secrets:set NAME`):
 *  RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET,
 *  STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, ADMIN_BOOTSTRAP_EMAILS
 */
const { onRequest, onCall, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();

const razorpayWebhookSecret = defineSecret('RAZORPAY_WEBHOOK_SECRET');
const stripeSecretKey = defineSecret('STRIPE_SECRET_KEY');
const stripeWebhookSecret = defineSecret('STRIPE_WEBHOOK_SECRET');
const adminBootstrapEmails = defineSecret('ADMIN_BOOTSTRAP_EMAILS');

const PLANS = {
  // Every plan is LIFETIME: one payment, the wedding website stays live
  // forever. durationDays is null = no expiry (expiresAt stays null).
  basic:   { name: 'Basic',   amountPaise: 49900,  durationDays: null },
  premium: { name: 'Premium', amountPaise: 99900,  durationDays: null },
  royal:   { name: 'Royal',   amountPaise: 199900, durationDays: null },
};

/** Mark a subscription active. Called only from verified webhooks. */
async function activateSubscription({ userId, planId, provider, providerRef }) {
  const plan = PLANS[planId];
  if (!plan) throw new Error(`Unknown plan: ${planId}`);
  const now = admin.firestore.Timestamp.now();
  // Lifetime plans (durationDays: null) never expire — expiresAt stays null.
  const expires = plan.durationDays
    ? admin.firestore.Timestamp.fromMillis(
        now.toMillis() + plan.durationDays * 24 * 60 * 60 * 1000
      )
    : null;
  const ref = db.collection('subscriptions').doc();
  await ref.set({
    userId,
    planId,
    planName: plan.name,
    amountPaise: plan.amountPaise,
    provider,
    providerRef: providerRef || null,
    status: 'active',
    startedAt: now,
    lifetime: !plan.durationDays,
    expiresAt: expires,
    createdAt: now,
    verifiedBy: 'webhook',
  });
  await db.collection('users').doc(userId).set(
    { plan: planId, planExpiresAt: expires },
    { merge: true }
  );
  return ref.id;
}

// ---------------------------------------------------------------------------
// Razorpay webhook — POST /razorpayWebhook
// Verifies the X-Razorpay-Signature HMAC over the RAW body before trusting it.
// ---------------------------------------------------------------------------
exports.razorpayWebhook = onRequest(
  { secrets: [razorpayWebhookSecret], cors: false },
  async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    const signature = req.get('x-razorpay-signature') || '';
    const expected = crypto
      .createHmac('sha256', razorpayWebhookSecret.value())
      .update(req.rawBody)
      .digest('hex');
    const ok =
      signature.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!ok) return res.status(400).send('Invalid signature');

    const event = req.body;
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const entity =
        (event.payload && event.payload.payment && event.payload.payment.entity) || {};
      const notes = entity.notes || {};
      if (notes.userId && notes.planId) {
        await activateSubscription({
          userId: notes.userId,
          planId: notes.planId,
          provider: 'razorpay',
          providerRef: entity.id,
        });
      }
    }
    return res.status(200).json({ received: true });
  }
);

// ---------------------------------------------------------------------------
// Stripe webhook — POST /stripeWebhook
// Uses stripe.webhooks.constructEvent with the raw body + signing secret.
// ---------------------------------------------------------------------------
exports.stripeWebhook = onRequest(
  { secrets: [stripeSecretKey, stripeWebhookSecret], cors: false },
  async (req, res) => {
    if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
    const Stripe = require('stripe');
    const stripe = new Stripe(stripeSecretKey.value());
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        req.get('stripe-signature'),
        stripeWebhookSecret.value()
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { userId, planId } = session.metadata || {};
      if (userId && planId && session.payment_status === 'paid') {
        await activateSubscription({
          userId,
          planId,
          provider: 'stripe',
          providerRef: session.id,
        });
      }
    }
    return res.status(200).json({ received: true });
  }
);

// ---------------------------------------------------------------------------
// createCheckout (callable) — STUB: creates a provider checkout session and
// returns its URL. Payment is confirmed ONLY by the webhooks above.
// Wire the Razorpay Orders API / Stripe Checkout here once keys are set.
// ---------------------------------------------------------------------------
exports.createCheckout = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Login required.');
  const { planId, provider } = request.data || {};
  if (!PLANS[planId]) throw new HttpsError('invalid-argument', 'Unknown plan.');
  if (!['razorpay', 'stripe'].includes(provider)) {
    throw new HttpsError('invalid-argument', 'Unknown provider.');
  }
  // TODO(phase-9): create Razorpay order / Stripe Checkout Session with
  // metadata { userId, planId } and return { checkoutUrl }.
  throw new HttpsError(
    'unimplemented',
    `Payment provider "${provider}" is not configured yet. ` +
      'Set the provider secrets and implement createCheckout (Phase 9).'
  );
});

// ---------------------------------------------------------------------------
// setAdminClaim (callable) — only an existing admin, or a bootstrap email
// listed in ADMIN_BOOTSTRAP_EMAILS, can grant the admin claim.
// ---------------------------------------------------------------------------
exports.setAdminClaim = onCall(
  { secrets: [adminBootstrapEmails] },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Login required.');
    const caller = await admin.auth().getUser(request.auth.uid);
    const bootstrap = (adminBootstrapEmails.value() || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const isBootstrap = caller.email && bootstrap.includes(caller.email.toLowerCase());
    if (!request.auth.token.admin && !isBootstrap) {
      throw new HttpsError('permission-denied', 'Admin access required.');
    }
    const { targetEmail, admin: makeAdmin } = request.data || {};
    if (!targetEmail) throw new HttpsError('invalid-argument', 'targetEmail required.');
    const target = await admin.auth().getUserByEmail(targetEmail);
    await admin.auth().setCustomUserClaims(target.uid, { admin: !!makeAdmin });
    return { ok: true, uid: target.uid, admin: !!makeAdmin };
  }
);

// ---------------------------------------------------------------------------
// onRsvpCreated — keeps a running RSVP counter on the wedding doc.
// ---------------------------------------------------------------------------
exports.onRsvpCreated = onDocumentCreated(
  'weddings/{weddingId}/guests/{guestId}',
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const guest = snap.data();
    const inc = guest.attendanceStatus === 'attending' ? (guest.guestCount || 0) + 1 : 0;
    await db.collection('weddings').doc(event.params.weddingId).set(
      {
        stats: {
          rsvpCount: admin.firestore.FieldValue.increment(1),
          attendingCount: admin.firestore.FieldValue.increment(inc),
        },
      },
      { merge: true }
    );
  }
);
