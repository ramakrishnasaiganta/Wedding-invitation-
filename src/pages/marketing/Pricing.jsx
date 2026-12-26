import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Reveal from '../../components/Reveal';
import { PLANS } from './siteData';

export default function Pricing() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-center font-display text-4xl font-bold text-burgundy-900">Pricing</h1>
      <div className="ww-divider mt-3 text-gold-500">◆</div>
      <p className="mx-auto mt-4 max-w-xl text-center text-stone-600">
        One simple payment per wedding website — and it stays live for a
        lifetime. Pay securely by UPI, card or net-banking.
      </p>
      <div className="mx-auto mt-8 max-w-2xl rounded-3xl border-2 border-gold-500 bg-gold-100/60 px-6 py-5 text-center">
        <p className="font-display text-lg font-bold text-burgundy-900">♾ Lifetime included — on every plan</p>
        <p className="mt-1 text-sm text-stone-600">
          Most invitation sites switch your link off after 30 days to a few months.
          With Welcome Wedding you pay once and your website stays live forever —
          no renewals, no expiry, no monthly hosting fees.
        </p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.12} className="h-full">
          <motion.div
            whileHover={{ y: -8, scale: 1.015 }}
            className={`relative flex flex-col rounded-3xl bg-white p-7 shadow-sm ${
              p.popular ? 'border-2 border-gold-500 ring-4 ring-gold-100' : 'border border-gold-200'
            }`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-burgundy-950">
                Most Popular
              </span>
            )}
            <h2 className="font-display text-xl font-semibold text-burgundy-900">{p.name}</h2>
            <p className="text-sm text-stone-500">{p.tagline}</p>
            <div className="mt-4">
              <span className="font-display text-5xl font-bold text-burgundy-800">₹{p.price}</span>
              <span className="text-stone-500"> one-time</span>
            </div>
            <ul className="mt-6 flex-1 space-y-2.5 text-sm text-stone-700">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-gold-600">✦</span> <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/register"
              className={`mt-7 block rounded-full py-3 text-center font-semibold ${
                p.popular ? 'bg-burgundy-700 text-white hover:bg-burgundy-800' : 'bg-cream text-burgundy-800 hover:bg-gold-100'
              }`}
            >
              Choose {p.name}
            </Link>
          </motion.div>
          </Reveal>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-stone-500">
        Payments are processed by Razorpay / Stripe. Your plan is activated only after the
        payment provider confirms the payment to our servers — never on a browser
        confirmation alone. Prices include your subdomain and hosting for a
        lifetime — one payment, no renewals, ever.
      </p>
    </div>
  );
}
