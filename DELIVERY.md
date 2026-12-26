# Welcome Wedding — Delivery State (26 Dec 2026)

## Built & verified locally
- Foundation + Phase 1 premium marketing site complete in this folder.
- `npm run build` PASSES (Vite production build; only a chunk-size warning).
- Local git: initialised on `main`, commits made locally.
- Hero video generated: `public/media/hero-loop.mp4` (10s cinematic loop)
  + generated poster `public/images/hero-poster.webp`.

## Repository
- Target: https://github.com/ganta-ganta/Wedding-invitation-
- Push via the GitHub connector (snapshot push-files) was APPROVED but
  GitHub returned 403 "Resource not accessible by integration":
  the Muse GitHub App does not yet have this NEW repository selected.
- ONE STEP FOR RAMA: open https://github.com/apps/meta-muse-ai/installations/new
  (or the app installation settings), select the `Wedding-invitation-`
  repository for the Muse app, save — then the push can be re-run.
- Snapshot push carries text files only (53 files ready). The two binary
  images (public/images/hero-poster.webp ~3 MB, story-family.webp ~0.6 MB)
  and the hero video (public/media/hero-loop.mp4 ~6.8 MB) cannot travel
  via snapshot push; add them with a normal `git push` from a signed-in
  machine or GitHub web upload. They ARE in the local git history.

## Not live yet (needs Rama)
- No Firebase project exists yet → nothing is deployed/hosted.
- Create Firebase projects `welcome-wedding-dev` / `welcome-wedding-prod`,
  fill `.env.*`, add GitHub Actions secrets, run `npm run seed`, then deploy.
- DNS: welcomewedding.in + app./admin. in Firebase console; tenant
  subdomains need the Cloudflare wildcard setup (docs/DEPLOYMENT.md).
  Until then tenant sites work at welcomewedding.in/w/{slug}.
