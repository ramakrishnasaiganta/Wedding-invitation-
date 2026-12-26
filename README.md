# Welcome Wedding

**Your Wedding. Your Story. Your Own Website.**

A multi-tenant Indian digital wedding invitation SaaS, developed by
**Ganta Solutions**. Every couple gets a personalised invitation website on
their own subdomain — e.g. `sai-priya.welcomewedding.in` — with countdown,
ceremonies, gallery, video invitation, venue maps and smart RSVP.

🔗 Repository: https://github.com/ganta-ganta/Wedding-invitation-

## Tech stack (exclusively)

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite) + Tailwind CSS |
| Auth | Firebase Authentication |
| Database | Cloud Firestore |
| Files | Firebase Storage |
| Backend | Firebase Cloud Functions (Node 20) |
| Hosting | Firebase Hosting (3 targets: main / app / admin) |
| CI/CD | GitHub Actions |

No MongoDB, Supabase, MySQL or VPS backends. Configuration via environment
variables; no credentials in code.

## Surfaces

| Hostname | Surface |
|---|---|
| `welcomewedding.in` | Marketing site — home, about, templates, pricing, features, contact, FAQ, login/register |
| `app.welcomewedding.in` | Customer dashboard — create weddings, builder, RSVP management, subscriptions |
| `admin.welcomewedding.in` | Admin dashboard — customers, websites, templates, subscriptions, revenue, support (custom-claim protected) |
| `{slug}.welcomewedding.in` | Customer invitation sites (see wildcard note below) |

## ⚠️ Wildcard subdomains & Firebase Hosting — read this

Firebase Hosting does **not** support wildcard subdomains: you cannot point
`*.welcomewedding.in` at it and have arbitrary tenant subdomains resolve.
This project therefore uses:

1. **Hostname-based tenant resolution in the app** — the SPA reads the
   incoming hostname, extracts the slug, and resolves it through Firestore
   `domains/{slug}` → `weddings/{weddingId}`.
2. **A path fallback that works on Firebase Hosting today** —
   `welcomewedding.in/w/{slug}` (e.g. `/w/sai-priya`).
3. **For true tenant subdomains**, put Cloudflare in front (wildcard DNS +
   a Worker that rewrites to the main Hosting site preserving the original
   host). Full steps: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Project structure

```
src/
  firebase/config.js        Firebase init (env-driven, demo mode if unset)
  context/AuthContext.jsx   Auth state + admin claim
  lib/tenant.js             hostname/path -> slug -> wedding resolution
  lib/rsvp.js               RSVP validation + duplicate protection + CSV
  data/sampleWedding.js     bundled DEMO wedding (sai-priya)
  pages/marketing/          Phase 1 public website
  pages/auth/               Login / Register
  pages/dashboard/          customer dashboard + wedding builder
  pages/admin/              admin dashboard
  pages/tenant/             the invitation site (countdown, events, RSVP…)
functions/index.js          payment webhooks (verified), admin claims, RSVP trigger
seed/                       templates.json (5 templates), sample wedding, seed.mjs
firestore.rules             owner-only access; public read = published only
storage.rules               owner writes; public reads only when published
docs/DEPLOYMENT.md          Firebase/DNS/payments/admin runbook
.github/workflows/          dev deploy, prod deploy, PR previews
```

## Firestore schema

```
users/{userId}
weddings/{weddingId}            (+ /events, /guests, /gallery, /private)
templates/{templateId}
subscriptions/{subscriptionId}  (written ONLY by verified webhooks)
domains/{slug}                  (slug -> weddingId, powers tenant routing)
supportTickets/{ticketId}
```

## Plans

Basic ₹499 · Premium ₹999 · Royal ₹1,999 (one-time — every plan is
**lifetime**: the wedding website stays live forever, no renewals or expiry).
Payment integration is
configurable for Razorpay and Stripe; a subscription is activated **only**
by a signature-verified server webhook — never by a frontend callback.

## Getting started

```bash
npm install
cp .env.example .env.development   # add your Firebase web config
npm run dev                        # http://localhost:5173
npm run build                      # production build -> dist/
```

Without Firebase env vars the app runs in **demo mode** (sample data,
browser-local RSVP) so every screen can be reviewed. Full setup, DNS,
secrets and go-live steps: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Build phases & status

1. ✅ Marketing website — done (this repo)
2. ✅ Authentication — Firebase Auth wired (email + Google), demo mode until a project exists
3. ✅ Customer dashboard — create/list weddings (Firestore or demo store)
4. ✅ Wedding template engine — 5 templates, theme-driven tenant renderer, builder/editor
5. ✅ Firestore integration — schema, rules, seed data
6. ✅ RSVP & guest management — validated form, duplicate protection, owner view + CSV export
7. ✅ Subdomain routing — hostname + `/w/:slug` resolution via `domains/{slug}` (wildcard DNS step documented)
8. 🔶 Admin dashboard — claim-gated panels live; template editing UI is next
9. 🔶 Payments — verified webhook handlers done; checkout session creation is a marked stub until provider keys are set
10. 🔶 Testing & deployment — workflows ready; needs Firebase projects + repo secrets

## Licence

Proprietary — © Ganta Solutions. All rights reserved.
