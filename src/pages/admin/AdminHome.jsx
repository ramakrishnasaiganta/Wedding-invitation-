import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db, firebaseReady } from '../../firebase/config';
import templates from '../../../seed/templates.json';
import { PLANS } from '../marketing/siteData';

/**
 * Admin dashboard (Phase 8 skeleton). Access is gated by the `admin`
 * custom claim — verified in ProtectedRoute and enforced again by
 * firestore.rules. Panels read live collections when Firebase is
 * connected; otherwise they show the panel structure with demo figures
 * clearly labelled.
 */
export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [liveSites, setLiveSites] = useState([]);

  useEffect(() => {
    (async () => {
      if (firebaseReady && db) {
        try {
          const [users, weddings, subs, tix] = await Promise.all([
            getDocs(collection(db, 'users')),
            getDocs(collection(db, 'weddings')),
            getDocs(collection(db, 'subscriptions')),
            getDocs(query(collection(db, 'supportTickets'), orderBy('createdAt', 'desc'), limit(10))),
          ]);
          const revenue = subs.docs
            .map((d) => d.data())
            .filter((s) => s.status === 'active')
            .reduce((sum, s) => sum + (s.amountPaise || 0), 0);
          setStats({
            customers: users.size,
            weddings: weddings.size,
            published: weddings.docs.filter((d) => d.data().published).length,
            subscriptions: subs.size,
            revenueInr: revenue / 100,
          });
          setCustomers(users.docs.slice(0, 10).map((d) => ({ id: d.id, ...d.data() })));
          setLiveSites(weddings.docs.filter((d) => d.data().published).slice(0, 10).map((d) => ({ id: d.id, ...d.data() })));
          setTickets(tix.docs.map((d) => ({ id: d.id, ...d.data() })));
          return;
        } catch (e) {
          console.warn('Admin live read failed (claim/rules?):', e);
        }
      }
      setStats({ customers: 0, weddings: 1, published: 1, subscriptions: 0, revenueInr: 0, demo: true });
      setTickets(JSON.parse(localStorage.getItem('ww_demo_tickets') || '[]'));
    })();
  }, []);

  const cards = stats && [
    ['Registered Customers', stats.customers],
    ['Wedding Websites', stats.weddings],
    ['Published (Live)', stats.published],
    ['Active Subscriptions', stats.subscriptions],
    ['Revenue', `₹${(stats.revenueInr || 0).toLocaleString('en-IN')}`],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-burgundy-900">Admin Dashboard</h1>
      <p className="text-sm text-stone-500">
        Welcome Wedding control room {stats?.demo && '· demo figures (connect Firebase for live data)'}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards?.map(([label, value]) => (
          <div key={label} className="rounded-3xl border border-gold-200 bg-white p-5 shadow-sm">
            <div className="font-display text-3xl font-bold text-burgundy-800">{value}</div>
            <div className="mt-1 text-xs uppercase tracking-wide text-stone-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Customers</h2>
          <ul className="mt-3 divide-y divide-gold-100 text-sm">
            {customers.map((c) => (
              <li key={c.id} className="flex justify-between py-2">
                <span>{c.displayName || c.email}</span>
                <span className="text-stone-400">{c.plan || 'none'}</span>
              </li>
            ))}
            {customers.length === 0 && <li className="py-2 text-stone-500">No customers yet.</li>}
          </ul>
        </section>

        <section className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Live Wedding Websites</h2>
          <ul className="mt-3 divide-y divide-gold-100 text-sm">
            {liveSites.map((s) => (
              <li key={s.id} className="flex justify-between py-2">
                <span>{s.groom?.name} & {s.bride?.name}</span>
                <a className="text-burgundy-700 hover:underline" href={`/w/${s.slug}`} target="_blank" rel="noreferrer">
                  {s.slug}.welcomewedding.in
                </a>
              </li>
            ))}
            {liveSites.length === 0 && <li className="py-2 text-stone-500">Nothing published yet.</li>}
          </ul>
        </section>

        <section className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Templates</h2>
          <ul className="mt-3 divide-y divide-gold-100 text-sm">
            {templates.map((t) => (
              <li key={t.id} className="flex justify-between py-2">
                <span>{t.name}</span>
                <span className="text-stone-400">{t.minPlan}+ · {t.active ? 'active' : 'off'}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-stone-400">Template records live in Firestore <code>templates/</code> (seeded); toggling and editing UI is Phase 8 work.</p>
        </section>

        <section className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Subscription Plans & Support</h2>
          <ul className="mt-3 divide-y divide-gold-100 text-sm">
            {PLANS.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>{p.name}</span><span className="text-stone-400">₹{p.price} one-time · lifetime</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 font-display font-semibold text-burgundy-900">Support Requests</h3>
          <ul className="mt-2 divide-y divide-gold-100 text-sm">
            {tickets.map((t, i) => (
              <li key={t.id || i} className="py-2">
                <strong>{t.subject}</strong> — {t.name} <span className="text-stone-400">({t.status})</span>
                <div className="text-stone-500">{t.message}</div>
              </li>
            ))}
            {tickets.length === 0 && <li className="py-2 text-stone-500">No open requests.</li>}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-gold-200 bg-cream p-6">
        <h2 className="font-display text-lg font-semibold text-burgundy-900">Analytics</h2>
        <p className="mt-1 text-sm text-stone-600">
          RSVP totals per wedding are maintained by the <code>onRsvpCreated</code> Cloud Function
          (<code>weddings.stats</code>). Product analytics (page views, funnel) plug in here in
          Phase 8 via Firebase Analytics — no placeholder numbers are shown.
        </p>
      </section>
    </div>
  );
}
