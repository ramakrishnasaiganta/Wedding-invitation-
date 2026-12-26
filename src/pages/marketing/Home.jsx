import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import templates from '../../../seed/templates.json';
import { PLANS, FEATURES } from './siteData';
import Reveal from '../../components/Reveal';

const TESTIMONIALS = [
  {
    quote: 'Our guests kept calling just to say how beautiful the invitation website was. The RSVP list alone saved us days of phone calls.',
    names: 'Sai & Priya', place: 'Vijayawada', template: 'Traditional Telugu',
  },
  {
    quote: 'The countdown, the maps for every function, the video invitation — it felt like a film about us. Worth every rupee of the Royal plan.',
    names: 'Rahul & Anusha', place: 'Hyderabad', template: 'Royal Indian',
  },
  {
    quote: 'We published in one evening, in Telugu for our parents and English for our friends. Haldi to reception, everything in one link.',
    names: 'Kiran & Divya', place: 'Guntur', template: 'South Indian Floral',
  },
];

function Hero() {
  const [videoReady, setVideoReady] = useState(false);
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-burgundy-950 text-ivory" aria-label="Welcome Wedding introduction">
      {/* poster (always present; video fades in over it when it can play) */}
      <img
        src="/images/hero-poster.webp"
        alt="A couple in burgundy, gold and ivory wedding attire beneath a flower-decked mandap at dusk"
        className="ww-kenburns absolute inset-0 h-full w-full object-cover"
        fetchpriority="high"
      />
      <video
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoReady ? 'opacity-100' : 'opacity-0'}`}
        autoPlay muted loop playsInline preload="metadata"
        poster="/images/hero-poster.webp"
        onCanPlay={() => setVideoReady(true)}
        aria-hidden="true"
      >
        <source src="/media/hero-loop.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-burgundy-950/70 via-burgundy-950/35 to-burgundy-950/85" />
      <div className="absolute inset-0 bg-gradient-to-r from-burgundy-950/50 via-transparent to-transparent" />

      <div className="relative mx-auto w-full max-w-5xl px-4 py-28 text-center">
        <motion.p
          initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}
          className="font-script text-5xl sm:text-6xl text-gold-300"
        >
          Welcome Wedding
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }}
          className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl font-bold leading-[1.08]"
        >
          Your Wedding. Your Story.<br />
          <span className="text-gold-300">Your Own Website.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3 }}
          className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-burgundy-50/90"
        >
          A premium digital invitation on your own subdomain — with a live countdown,
          every ceremony, your photos and film, venue directions and smart RSVP.
          In Telugu and English, ready in minutes.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45 }}
          className="mt-9 flex flex-wrap justify-center gap-3"
        >
          <Link to="/register" className="rounded-full bg-gold-500 px-8 py-3.5 font-semibold text-burgundy-950 shadow-lg shadow-black/30 transition hover:bg-gold-400">
            Create My Website
          </Link>
          <Link to="/w/sai-priya" className="rounded-full border border-ivory/60 bg-white/5 px-8 py-3.5 font-semibold text-ivory backdrop-blur transition hover:bg-white/15">
            View a Live Invitation
          </Link>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.7 }}
          className="mt-7 text-xs uppercase tracking-[0.25em] text-burgundy-100/80"
        >
          From ₹499 · Your own subdomain · No app needed for guests
        </motion.p>
      </div>

      <motion.a
        href="#story"
        aria-label="Scroll down to discover more"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gold-300"
      >
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="block text-2xl">⌄</motion.span>
      </motion.a>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <Hero />

      {/* STORY */}
      <section id="story" className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="font-script text-4xl text-burgundy-700">An invitation worthy of the day</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-burgundy-950 leading-snug">
              Paper cards get lost.<br />Your story deserves an address.
            </h2>
            <p className="mt-5 leading-relaxed text-stone-600">
              A wedding is not one event — it is haldi mornings and sangeet nights, a hundred
              relatives travelling from three states, and one muhurtham everyone is counting
              down to. Welcome Wedding gathers all of it into a single, beautiful link:
              your names in gold, your ceremonies with directions, your film, your photos —
              and RSVPs that organise themselves.
            </p>
            <p className="mt-4 leading-relaxed text-stone-600">
              Share it on WhatsApp, print the address on your card, and watch the blessings
              arrive — from Vijayawada to Virginia.
            </p>
            <div className="mt-7 flex gap-3">
              <Link to="/templates" className="rounded-full bg-burgundy-700 px-6 py-3 font-semibold text-white hover:bg-burgundy-800">
                Explore Templates
              </Link>
              <Link to="/features" className="rounded-full border border-burgundy-600 px-6 py-3 font-semibold text-burgundy-700 hover:bg-burgundy-50">
                See Features
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <figure className="ww-sheen overflow-hidden rounded-[2rem] shadow-xl shadow-burgundy-100">
              <img
                src="/images/story-family.webp"
                alt="A couple and their parents smiling together while viewing their wedding invitation on a phone"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </figure>
          </Reveal>
        </div>

        {/* stats */}
        <Reveal delay={0.1}>
          <dl className="mt-16 grid grid-cols-2 gap-4 rounded-[2rem] bg-burgundy-950 px-6 py-8 text-center text-ivory sm:grid-cols-4">
            {[
              ['5', 'Designer templates'],
              ['2', 'Languages — Telugu & English'],
              ['₹499', 'One-time · live for a lifetime'],
              ['30 min', 'From signup to published'],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="order-2 mt-1 block text-[11px] uppercase tracking-[0.2em] text-burgundy-200">{l}</dt>
                <dd className="font-display text-3xl font-bold text-gold-300">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="text-center font-display text-3xl sm:text-4xl font-bold text-burgundy-950">Three steps to your website</h2>
            <div className="ww-divider mt-3 text-gold-500">◆</div>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              ['1', 'Choose a template', 'Traditional Telugu, Royal, Modern Minimalist, South Indian Floral or Nikah — then make it yours with your colours and fonts.'],
              ['2', 'Add your story', 'Names, dates, ceremonies, photos, your video invitation and venue maps — all from one simple dashboard.'],
              ['3', 'Publish & share', 'Go live on your own subdomain, share on WhatsApp, and watch RSVPs arrive in real time.'],
            ].map(([n, t, d], i) => (
              <Reveal key={n} delay={i * 0.12}>
                <motion.div whileHover={{ y: -6 }} className="h-full rounded-3xl border border-gold-200 bg-white p-7 text-center shadow-sm">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-burgundy-700 font-display text-xl font-bold text-gold-300">{n}</div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-burgundy-900">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{d}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <h2 className="text-center font-display text-3xl sm:text-4xl font-bold text-burgundy-950">Everything your invitation needs</h2>
          <div className="ww-divider mt-3 text-gold-500">◆</div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.slice(0, 6).map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.1}>
              <motion.div whileHover={{ y: -5 }} className="h-full rounded-3xl border border-gold-100 bg-white p-6 shadow-sm">
                <div className="text-3xl" aria-hidden>{f.icon}</div>
                <h3 className="mt-3 font-display text-lg font-semibold text-burgundy-900">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{f.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-9 text-center">
          <Link to="/features" className="font-medium text-burgundy-700 hover:underline">See all features →</Link>
        </Reveal>
      </section>

      {/* TEMPLATES */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="text-center font-display text-3xl sm:text-4xl font-bold text-burgundy-950">Designer templates</h2>
            <div className="ww-divider mt-3 text-gold-500">◆</div>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {templates.slice(0, 3).map((t, i) => (
              <Reveal key={t.id} delay={i * 0.12}>
                <motion.article whileHover={{ y: -8, rotate: -0.3 }} className="ww-sheen overflow-hidden rounded-3xl border border-gold-200 bg-white shadow-sm">
                  <div className="flex h-40 items-center justify-center" style={{ background: `linear-gradient(135deg, ${t.theme.primary}, ${t.theme.accent})` }}>
                    <span className="font-script text-5xl text-white/95">{t.name.split(' ')[0]}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-semibold text-burgundy-900">{t.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">{t.description}</p>
                    <Link to="/templates" className="mt-3 inline-block text-sm font-medium text-burgundy-700 hover:underline">
                      Preview this style →
                    </Link>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-9 text-center">
            <Link to="/templates" className="font-medium text-burgundy-700 hover:underline">Browse all five templates →</Link>
          </Reveal>
        </div>
      </section>

      {/* PRICING */}
      <section className="bg-burgundy-950 py-20 text-ivory">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <h2 className="text-center font-display text-3xl sm:text-4xl font-bold">Simple, honest pricing</h2>
            <p className="mt-2 text-center text-burgundy-200">One payment. Your website stays live for a lifetime — no renewals, no expiry.</p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PLANS.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.12}>
                <motion.div
                  whileHover={{ y: -8, scale: 1.015 }}
                  className={`ww-sheen h-full rounded-3xl p-7 ${p.popular ? 'bg-ivory text-stone-800 ring-4 ring-gold-500' : 'border border-burgundy-700 bg-burgundy-900'}`}
                >
                  <h3 className={`font-display text-lg font-semibold ${p.popular ? 'text-burgundy-900' : 'text-gold-300'}`}>{p.name}</h3>
                  <div className="mt-2 font-display text-5xl font-bold">₹{p.price}</div>
                  <p className={`mt-1 text-sm ${p.popular ? 'text-stone-500' : 'text-burgundy-200'}`}>{p.tagline}</p>
                  <ul className={`mt-5 space-y-2 text-sm ${p.popular ? 'text-stone-600' : 'text-burgundy-100'}`}>
                    {p.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex gap-2"><span className="text-gold-500">✦</span>{f}</li>
                    ))}
                  </ul>
                  <Link to="/pricing" className={`mt-6 inline-block rounded-full px-6 py-2.5 text-sm font-semibold ${p.popular ? 'bg-burgundy-700 text-white' : 'bg-gold-500 text-burgundy-950'}`}>
                    View {p.name} Plan
                  </Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <p className="text-center font-script text-4xl text-burgundy-700">Loved by couples</p>
          <h2 className="mt-2 text-center font-display text-3xl sm:text-4xl font-bold text-burgundy-950">Stories from the big day</h2>
          <div className="ww-divider mt-3 text-gold-500">◆</div>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((tst, i) => (
            <Reveal key={tst.names} delay={i * 0.12}>
              <motion.figure whileHover={{ y: -5 }} className="flex h-full flex-col rounded-3xl border border-gold-200 bg-white p-7 shadow-sm">
                <div className="text-gold-500" aria-label="5 out of 5 stars">★★★★★</div>
                <blockquote className="mt-3 flex-1 font-display text-[17px] italic leading-relaxed text-stone-700">
                  “{tst.quote}”
                </blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold text-burgundy-900">{tst.names}</span>
                  <span className="text-stone-500"> · {tst.place} · {tst.template}</span>
                </figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-stone-400">Illustrative couple stories shown for design preview; real reviews will replace them after launch.</p>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden">
        <img src="/images/hero-poster.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-burgundy-950/80" />
        <Reveal className="relative mx-auto max-w-3xl px-4 py-24 text-center text-ivory">
          <p className="font-script text-5xl text-gold-300">Begin your forever</p>
          <h2 className="mt-4 font-display text-3xl sm:text-5xl font-bold leading-tight">Your website can be live<br />before dinner tonight.</h2>
          <Link to="/register" className="mt-8 inline-block rounded-full bg-gold-500 px-9 py-4 font-semibold text-burgundy-950 shadow-lg hover:bg-gold-400">
            Create My Website — from ₹499
          </Link>
          <p className="mt-4 text-sm text-burgundy-200">Free to start · Publish when you are ready</p>
        </Reveal>
      </section>
    </div>
  );
}
