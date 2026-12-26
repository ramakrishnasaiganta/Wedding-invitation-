import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, firebaseReady } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'General', message: '' });
  const [state, setState] = useState('idle');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setState('sending');
    try {
      if (firebaseReady && db) {
        await addDoc(collection(db, 'supportTickets'), {
          ...form,
          status: 'open',
          userId: user?.uid || null,
          createdAt: serverTimestamp(),
        });
      } else {
        const store = JSON.parse(localStorage.getItem('ww_demo_tickets') || '[]');
        store.push({ ...form, status: 'open', createdAt: new Date().toISOString() });
        localStorage.setItem('ww_demo_tickets', JSON.stringify(store));
      }
      setState('done');
    } catch {
      setState('error');
    }
  }

  const inputCls = 'w-full rounded-xl border border-gold-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-burgundy-500';

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-center font-display text-4xl font-bold text-burgundy-900">Contact Us</h1>
      <div className="ww-divider mt-3 text-gold-500">◆</div>
      <p className="mt-4 text-center text-stone-600">
        Questions about your wedding website? We usually reply within one working day.
      </p>
      {state === 'done' ? (
        <div className="mt-10 rounded-3xl border border-gold-300 bg-white p-8 text-center">
          <div className="text-4xl">🙏</div>
          <p className="mt-2 font-display text-xl font-semibold text-burgundy-800">Thank you! Your message has been received.</p>
          <p className="mt-1 text-sm text-stone-500">Our team will get back to you shortly.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-10 rounded-3xl border border-gold-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Name *</label>
              <input required className={inputCls} value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Email *</label>
              <input required type="email" className={inputCls} value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Phone</label>
              <input className={inputCls} value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Subject</label>
              <select className={inputCls} value={form.subject} onChange={set('subject')}>
                <option>General</option>
                <option>Templates & Design</option>
                <option>Pricing & Payments</option>
                <option>Technical Support</option>
                <option>Custom Domain</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Message *</label>
            <textarea required rows={5} className={inputCls} value={form.message} onChange={set('message')} />
          </div>
          {state === 'error' && <p className="mt-3 text-sm text-red-600">Something went wrong. Please try again.</p>}
          <button disabled={state === 'sending'} className="mt-5 w-full rounded-full bg-burgundy-700 py-3 font-semibold text-white hover:bg-burgundy-800 disabled:opacity-60">
            {state === 'sending' ? 'Sending…' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
