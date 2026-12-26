import { useState } from 'react';
import { submitRsvp, validateRsvp } from '../lib/rsvp';

export default function RSVPForm({ weddingId, labels }) {
  const L = labels || {};
  const [form, setForm] = useState({
    guestName: '', phone: '', attendanceStatus: 'attending', guestCount: 0, message: '',
  });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | done
  const [demo, setDemo] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validateRsvp(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState('sending');
    const res = await submitRsvp(weddingId, form);
    if (!res.ok) {
      setErrors(res.errors || {});
      setState('idle');
      return;
    }
    setDemo(Boolean(res.demo));
    setState('done');
  }

  if (state === 'done') {
    return (
      <div className="rounded-2xl border border-gold-300 bg-white/85 p-6 text-center">
        <div className="text-4xl">💌</div>
        <p className="mt-2 font-display text-xl font-semibold text-burgundy-800">
          {L.thanks || 'Thank you! Your RSVP has been recorded.'}
        </p>
        {demo && (
          <p className="mt-2 text-xs text-stone-500">
            Demo mode: this response was stored in your browser only (no Firebase project connected yet).
          </p>
        )}
      </div>
    );
  }

  const inputCls =
    'w-full rounded-xl border border-gold-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-burgundy-500 focus:ring-2 focus:ring-burgundy-100';
  const err = (k) => errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-gold-300 bg-white/85 p-6 shadow-sm text-left">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">{L.name || 'Your Name'} *</label>
          <input className={inputCls} value={form.guestName} onChange={set('guestName')} placeholder="Full name" />
          {err('guestName')}
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">{L.phone || 'Phone (WhatsApp)'} *</label>
          <input className={inputCls} value={form.phone} onChange={set('phone')} placeholder="98765 43210" inputMode="tel" />
          {err('phone')}
        </div>
      </div>
      <div className="mt-4">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">{L.attending || 'Will you attend?'} *</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            ['attending', L.yes || 'Joyfully Accepts'],
            ['maybe', L.maybe || 'Maybe'],
            ['not_attending', L.no || 'Regretfully Declines'],
          ].map(([v, label]) => (
            <button
              type="button"
              key={v}
              onClick={() => setForm((f) => ({ ...f, attendanceStatus: v }))}
              className={`rounded-full px-4 py-2 text-sm border transition ${
                form.attendanceStatus === v
                  ? 'bg-burgundy-700 text-white border-burgundy-700'
                  : 'border-gold-300 bg-white text-stone-600 hover:border-burgundy-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {err('attendanceStatus')}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">{L.guests || 'Additional Guests'}</label>
          <input className={inputCls} type="number" min="0" max="50" value={form.guestCount} onChange={set('guestCount')} />
          {err('guestCount')}
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">{L.message || 'Message for the couple'}</label>
          <input className={inputCls} value={form.message} onChange={set('message')} placeholder="Your blessings…" maxLength={500} />
          {err('message')}
        </div>
      </div>
      <button
        type="submit"
        disabled={state === 'sending'}
        className="mt-5 w-full rounded-full bg-burgundy-700 py-3 font-semibold text-white hover:bg-burgundy-800 disabled:opacity-60"
      >
        {state === 'sending' ? 'Sending…' : L.submit || 'Send RSVP'}
      </button>
    </form>
  );
}
