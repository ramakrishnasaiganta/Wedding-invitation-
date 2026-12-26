import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  doc, getDoc, updateDoc, collection, getDocs, addDoc, deleteDoc,
  setDoc, deleteField, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db, firebaseReady } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { sampleWedding } from '../../data/sampleWedding';
import templates from '../../../seed/templates.json';
import { guestsToCsv } from '../../lib/rsvp';
import { weddingUrl } from '../../lib/tenant';

const live = () => firebaseReady && db;

/**
 * Wedding builder / editor. Sections:
 *  Details (names, family, date, message) · Template & colours ·
 *  Events · Gallery · Venue · Subdomain & publish · RSVP responses.
 * Works against Firestore when configured; in demo mode it edits the
 * bundled sample in-memory so the flow can be reviewed.
 */
export default function WeddingEditor() {
  const { id } = useParams();
  const { user } = useAuth();
  const [w, setW] = useState(null);
  const [events, setEvents] = useState([]);
  const [guests, setGuests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [newEvent, setNewEvent] = useState({ name: '', date: '', venue: '', mapsUrl: '', description: '' });
  const [newPhoto, setNewPhoto] = useState('');

  const isDemo = !live() || user?.uid === 'demo-user' || String(id).startsWith('demo');

  useEffect(() => {
    (async () => {
      if (!isDemo) {
        const snap = await getDoc(doc(db, 'weddings', id));
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          if (data.weddingDate?.toDate) data.weddingDate = data.weddingDate.toDate().toISOString();
          setW(data);
          const ev = await getDocs(query(collection(db, 'weddings', id, 'events'), orderBy('date', 'asc')));
          setEvents(ev.docs.map((d) => ({ id: d.id, ...d.data(), date: d.data().date?.toDate ? d.data().date.toDate().toISOString() : d.data().date })));
          const gs = await getDocs(query(collection(db, 'weddings', id, 'guests'), orderBy('createdAt', 'desc')));
          setGuests(gs.docs.map((d) => ({ id: d.id, ...d.data() })));
          return;
        }
      }
      setW({ ...sampleWedding });
      setEvents(sampleWedding.events.map((e, i) => ({ ...e, id: `demo-ev-${i}` })));
      setGuests(JSON.parse(localStorage.getItem('ww_demo_rsvps') || '[]'));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!w) return <div className="mx-auto max-w-4xl px-4 py-16 text-stone-500">Loading editor…</div>;

  const set = (path, value) => {
    setW((prev) => {
      const next = structuredClone(prev);
      const parts = path.split('.');
      let obj = next;
      for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = value;
      return next;
    });
  };

  async function save() {
    setSaving(true); setNotice('');
    try {
      if (!isDemo) {
        const { id: _id, ...data } = w;
        await updateDoc(doc(db, 'weddings', id), {
          ...data,
          weddingDate: data.weddingDate ? new Date(data.weddingDate) : null,
          updatedAt: serverTimestamp(),
        });
      }
      setNotice(isDemo ? 'Saved (demo preview — connect Firebase to persist).' : 'Saved.');
    } catch (e) {
      setNotice(`Error: ${e.message}`);
    } finally { setSaving(false); }
  }

  async function togglePublish() {
    const next = !w.published;
    if (!isDemo) {
      await updateDoc(doc(db, 'weddings', id), { published: next, updatedAt: serverTimestamp() });
      if (next) {
        await setDoc(doc(db, 'domains', w.slug), {
          slug: w.slug, weddingId: id, ownerId: user.uid, createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'domains', w.slug), { weddingId: deleteField() }).catch(() => {});
      }
    }
    setW({ ...w, published: next });
    setNotice(next ? `Published! Live at ${w.slug}.welcomewedding.in` : 'Unpublished.');
  }

  async function addEvent(e) {
    e.preventDefault();
    const ev = { ...newEvent, date: newEvent.date ? new Date(newEvent.date).toISOString() : new Date().toISOString() };
    if (!isDemo) {
      const ref = await addDoc(collection(db, 'weddings', id, 'events'), {
        ...ev, date: new Date(ev.date),
      });
      ev.id = ref.id;
    } else {
      ev.id = `demo-ev-${Date.now()}`;
    }
    setEvents((prev) => [...prev, ev].sort((a, b) => new Date(a.date) - new Date(b.date)));
    setNewEvent({ name: '', date: '', venue: '', mapsUrl: '', description: '' });
  }

  async function removeEvent(evId) {
    if (!isDemo) await deleteDoc(doc(db, 'weddings', id, 'events', evId));
    setEvents((prev) => prev.filter((e) => e.id !== evId));
  }

  function exportCsv() {
    const blob = new Blob([guestsToCsv(guests)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rsvps-${w.slug}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const inputCls = 'w-full rounded-xl border border-gold-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-burgundy-500';
  const labelCls = 'text-xs font-semibold uppercase tracking-wider text-stone-500';
  const sectionCls = 'rounded-3xl border border-gold-200 bg-white p-6 shadow-sm';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link to="/app" className="text-sm text-burgundy-700 hover:underline">← All weddings</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-burgundy-900">
          {w.groom?.name} & {w.bride?.name}
        </h1>
        <div className="flex gap-2">
          <Link to={weddingUrl(w.slug)} className="rounded-full border border-burgundy-600 px-4 py-2 text-sm font-medium text-burgundy-700">
            Preview Site
          </Link>
          <button onClick={togglePublish} className={`rounded-full px-4 py-2 text-sm font-semibold text-white ${w.published ? 'bg-stone-500' : 'bg-green-700'}`}>
            {w.published ? 'Unpublish' : 'Publish Website'}
          </button>
        </div>
      </div>
      {notice && <p className="mt-3 rounded-xl bg-cream px-4 py-2.5 text-sm text-burgundy-900">{notice}</p>}

      <div className="mt-6 grid gap-6">
        {/* DETAILS */}
        <section className={sectionCls}>
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Couple & Family Details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Groom Name</label><input className={inputCls} value={w.groom.name} onChange={(e) => set('groom.name', e.target.value)} /></div>
            <div><label className={labelCls}>Bride Name</label><input className={inputCls} value={w.bride.name} onChange={(e) => set('bride.name', e.target.value)} /></div>
            <div><label className={labelCls}>Groom's Father</label><input className={inputCls} value={w.groom.father} onChange={(e) => set('groom.father', e.target.value)} /></div>
            <div><label className={labelCls}>Groom's Mother</label><input className={inputCls} value={w.groom.mother} onChange={(e) => set('groom.mother', e.target.value)} /></div>
            <div><label className={labelCls}>Bride's Father</label><input className={inputCls} value={w.bride.father} onChange={(e) => set('bride.father', e.target.value)} /></div>
            <div><label className={labelCls}>Bride's Mother</label><input className={inputCls} value={w.bride.mother} onChange={(e) => set('bride.mother', e.target.value)} /></div>
            <div>
              <label className={labelCls}>Wedding Date & Time</label>
              <input type="datetime-local" className={inputCls}
                     value={w.weddingDate ? String(w.weddingDate).slice(0, 16) : ''}
                     onChange={(e) => set('weddingDate', e.target.value ? new Date(e.target.value).toISOString() : '')} />
            </div>
            <div>
              <label className={labelCls}>Language</label>
              <select className={inputCls} value={w.language || 'en'} onChange={(e) => set('language', e.target.value)}>
                <option value="en">English</option>
                <option value="te">Telugu</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className={labelCls}>Welcome Message</label>
            <textarea rows={2} className={inputCls} value={w.welcomeMessage || ''} onChange={(e) => set('welcomeMessage', e.target.value)} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls}>Cover Photo URL</label><input className={inputCls} value={w.coverImage || ''} onChange={(e) => set('coverImage', e.target.value)} placeholder="https://…" /></div>
            <div><label className={labelCls}>Invitation Video URL</label><input className={inputCls} value={w.videoUrl || ''} onChange={(e) => set('videoUrl', e.target.value)} placeholder="Firebase Storage URL" /></div>
          </div>
          <p className="mt-2 text-xs text-stone-400">Photo/video uploads to Firebase Storage are wired in the storage rules; the upload UI lands in Phase 4.</p>
        </section>

        {/* TEMPLATE + SUBDOMAIN */}
        <section className={sectionCls}>
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Template & Subdomain</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Template</label>
              <select className={inputCls} value={w.templateId} onChange={(e) => set('templateId', e.target.value)}>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Subdomain (slug)</label>
              <div className="flex items-center gap-1">
                <input className={inputCls} value={w.slug} onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} />
                <span className="whitespace-nowrap text-sm text-stone-500">.welcomewedding.in</span>
              </div>
            </div>
          </div>
        </section>

        {/* VENUE */}
        <section className={sectionCls}>
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Main Venue</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><label className={labelCls}>Venue Name</label><input className={inputCls} value={w.venue?.name || ''} onChange={(e) => set('venue.name', e.target.value)} /></div>
            <div><label className={labelCls}>Address</label><input className={inputCls} value={w.venue?.address || ''} onChange={(e) => set('venue.address', e.target.value)} /></div>
            <div><label className={labelCls}>Google Maps URL</label><input className={inputCls} value={w.venue?.mapsUrl || ''} onChange={(e) => set('venue.mapsUrl', e.target.value)} /></div>
          </div>
        </section>

        {/* EVENTS */}
        <section className={sectionCls}>
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Ceremonies & Events</h2>
          <ul className="mt-3 divide-y divide-gold-100">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-2.5 text-sm">
                <span><strong className="text-burgundy-900">{e.name}</strong> · {new Date(e.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {e.venue}</span>
                <button onClick={() => removeEvent(e.id)} className="text-red-500 hover:underline">Remove</button>
              </li>
            ))}
            {events.length === 0 && <li className="py-2 text-sm text-stone-500">No events yet.</li>}
          </ul>
          <form onSubmit={addEvent} className="mt-4 grid gap-3 sm:grid-cols-5">
            <input required className={inputCls} placeholder="Event name" value={newEvent.name} onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })} />
            <input required type="datetime-local" className={inputCls} value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} />
            <input className={inputCls} placeholder="Venue" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} />
            <input className={inputCls} placeholder="Maps URL" value={newEvent.mapsUrl} onChange={(e) => setNewEvent({ ...newEvent, mapsUrl: e.target.value })} />
            <button className="rounded-xl bg-burgundy-700 px-4 py-2 text-sm font-semibold text-white">Add Event</button>
          </form>
        </section>

        {/* GALLERY */}
        <section className={sectionCls}>
          <h2 className="font-display text-lg font-semibold text-burgundy-900">Gallery</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {(w.gallery || []).map((url, i) => (
              <img key={i} src={url} alt="" className="aspect-square w-full rounded-xl object-cover" />
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input className={inputCls} placeholder="Paste a photo URL" value={newPhoto} onChange={(e) => setNewPhoto(e.target.value)} />
            <button
              onClick={() => { if (newPhoto) { set('gallery', [...(w.gallery || []), newPhoto]); setNewPhoto(''); } }}
              className="whitespace-nowrap rounded-xl bg-burgundy-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Add Photo
            </button>
          </div>
        </section>

        {/* RSVPs */}
        <section className={sectionCls}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-burgundy-900">RSVP Responses ({guests.length})</h2>
            <button onClick={exportCsv} disabled={!guests.length} className="rounded-full border border-burgundy-600 px-4 py-1.5 text-sm font-medium text-burgundy-700 disabled:opacity-40">
              Export CSV
            </button>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="text-xs uppercase tracking-wide text-stone-400">
                <th className="py-2 pr-3">Guest</th><th className="pr-3">Phone</th><th className="pr-3">Status</th><th className="pr-3">+Guests</th><th>Message</th>
              </tr></thead>
              <tbody>
                {guests.map((g, i) => (
                  <tr key={g.id || i} className="border-t border-gold-100">
                    <td className="py-2 pr-3 font-medium">{g.guestName}</td>
                    <td className="pr-3">{g.phone}</td>
                    <td className="pr-3">{g.attendanceStatus}</td>
                    <td className="pr-3">{g.guestCount}</td>
                    <td className="text-stone-500">{g.message}</td>
                  </tr>
                ))}
                {guests.length === 0 && <tr><td colSpan={5} className="py-3 text-stone-500">No responses yet — share your site to start receiving RSVPs.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <button onClick={save} disabled={saving} className="rounded-full bg-burgundy-700 py-3.5 font-semibold text-white hover:bg-burgundy-800 disabled:opacity-60">
          {saving ? 'Saving…' : 'Save All Changes'}
        </button>
      </div>
    </div>
  );
}
