# Welcome Wedding — Deployment Guide

## 1. Create the Firebase projects (Rama, one-time)

1. Go to https://console.firebase.google.com and create **two** projects:
   - `welcome-wedding-dev` (development)
   - `welcome-wedding-prod` (production)
2. In each project enable: **Authentication** (Email/Password + Google),
   **Firestore Database**, **Storage**, **Functions** (Blaze plan required
   for outbound payment-provider calls), and **Hosting**.
3. Register a Web app in each project and copy its config into the GitHub
   secrets below (and into a local `.env.development` / `.env.production`).
4. Update `.firebaserc` if the project IDs differ.

## 2. Local setup

```bash
npm install
npm --prefix functions install
cp .env.example .env.development   # fill in the DEV web config
npm run dev
firebase emulators:start           # optional, full local stack
```

Seed the templates + demo wedding (needs a service-account key):

```bash
GOOGLE_APPLICATION_CREDENTIALS=/path/service-account.json npm run seed
```

## 3. GitHub Actions secrets

| Secret | Used by |
|---|---|
| `DEV_FIREBASE_*` / `PROD_FIREBASE_*` | build-time web config per env |
| `FIREBASE_SERVICE_ACCOUNT_DEV` | dev deploy + PR previews |
| `FIREBASE_SERVICE_ACCOUNT_PROD` | production deploy |

Branches: `develop` → dev project, `main` → production (protected,
environment approval on the `production` environment).

## 4. DNS & domains — READ THIS (wildcard subdomains)

Firebase Hosting supports custom domains for **individual** hostnames
(`welcomewedding.in`, `www`, `app.`, `admin.`) with automatic SSL.
**It does NOT support wildcard subdomains** — you cannot point
`*.welcomewedding.in` at Firebase Hosting and have `sai-priya.` and
`rahul-anusha.` resolve automatically.

### Chosen architecture

- `welcomewedding.in` / `www` → Hosting target **main** (marketing site)
- `app.welcomewedding.in` → Hosting target **app** (customer dashboard)
- `admin.welcomewedding.in` → Hosting target **admin** (admin dashboard)
- Tenant invitations work **today** at `welcomewedding.in/w/{slug}`
  (e.g. `welcomewedding.in/w/sai-priya`). The app resolves the tenant from
  the hostname first, then falls back to the `/w/{slug}` path.
- For pretty tenant subdomains (`sai-priya.welcomewedding.in`), put
  **Cloudflare** in front:
  1. Move the domain's DNS to Cloudflare.
  2. Add a wildcard DNS record `*` (proxied, orange cloud).
  3. Add a Cloudflare Worker route `*.welcomewedding.in/*` that rewrites
     the request to the **main** Hosting site, preserving the original
     hostname in an `X-Original-Host` header (the app already reads the
     hostname to resolve the slug via `domains/{slug}`).
  4. Cloudflare provides the wildcard SSL certificate automatically.
  Alternatives: a Cloud Run reverse proxy, or per-wedding subdomains added
  manually in the Firebase console (does not scale).

### Steps for the three fixed hostnames

For each of `welcomewedding.in`, `app.`, `admin.`: Firebase Console →
Hosting → Add custom domain → follow the TXT/A record instructions →
SSL provisions automatically (can take a few hours).

## 5. Payments (Phase 9)

1. Create Razorpay and/or Stripe accounts.
2. Set function secrets:
   `firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET` (and the
   others listed in `.env.example`).
3. Register webhook endpoints:
   - Razorpay → `https://<region>-<project>.cloudfunctions.net/razorpayWebhook`
   - Stripe → `https://<region>-<project>.cloudfunctions.net/stripeWebhook`
4. Implement `createCheckout` in `functions/index.js` (order/session
   creation). **Subscriptions activate only from verified webhooks** —
   never trust a frontend "payment success" callback.

## 6. First admin

1. Register normally on the site.
2. Set the function secret `ADMIN_BOOTSTRAP_EMAILS` to your email.
3. Call the `setAdminClaim` callable once (or temporarily from the
   Functions shell) to grant yourself `{ admin: true }`.
4. Sign out/in to refresh the token. Admin routes verify the claim
   server-side in rules (`request.auth.token.admin`) and in the UI.
