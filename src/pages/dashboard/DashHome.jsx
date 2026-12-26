import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection, query, where, getDocs, addDoc, serverTimestamp, orderBy,
} from 'firebase/firestore';
import { db, firebaseReady } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { sampleWedding } from '../../data/sampleWedding';
import { weddingUrl } from '../../lib/tenant';

function slugify(s) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function DashHome() {
  const { user } = useAuth();
  const [weddings, setWeddings] = useState(null);
  const [form, setForm] = useState({ groomName: '', brideName: '', date: '' });
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  async function load() {
    if (firebaseReady && db && user?.uid && user.uid !== 'demo-user') {
      const q = query(
        collection(db, 'weddings'),
        where('ownerId', '==', user.uid),
        orderBy('updatedAt', 'desc')
      );
      const snap = await getDocs(q);
      setWeddings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } else {
      const mine = JSON.parse(localStorage.getItem('ww_demo_weddings') || 'null');
      setWeddings(mine || [{ ...sampleWedding, mine: true }]);
    }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user?.uid]);

  async function createWedding(e) {
    e.preventDefault();
    setError('');
    const slug = slugify(`${form.groomName.split(' ')[0]}-${form.brideName.split(' ')[0]}`);
    if (!slug) { setError('Please enter both names.'); return; }
    setCreating(true);
    try {
      const base = {
        ownerId: user.uid,
        slug,
        templateId: 'traditional-telugu',
        language: 'en',
        groom: { name: form.groomName, father: '', mother: '', about: '' },
        bride: { name: form.brideName, father: '', mother: '', about: '' },
        welcomeMessage: '',
        weddingDate: form.date ? new Date(form.date).toISOString() : '',
        venue: { name: '', address: '', mapsUrl: '' },
        coverImage: '',
        videoUrl: '',
        published: false,
      };
      if (firebaseReady && db && user.uid !== 'demo-user') {
        await addDoc(collection(db, 'weddings'), {
          ...base, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      } else {
        const mine = JSON.parse(localStorage.getItem('ww_demo_weddings') || '[]');
        mine.unshift({ ...base, id: `demo-${Date.now()}` });
        localStorage.setItem('ww_demo_weddings', JSON.stringify(mine));
      }
      setForm({ groomName: '', brideName: '', date: '' });
      await load();
    } catch (err) {
      setError(err.message || 'Could not create the wedding.');
    } finally { setCreating(false); }
  }

  const inputCls = 'w-full rounded-xl border border-gold-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-burgundy-500';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-burgundy-900">My Weddings</h1>
          <p className="text-sm text-stone-500">Welcome, {user?.displayName || user?.email}</p>
        </div>
        <div className="rounded-2xl border border-gold-200 bg-white px-4 py-3 text-sm shadow-sm">
          Plan: <strong className="text-burgundy-800">None / Demo</strong>{' '}
          <Link to="/pricing" className="ml-2 font-medium text-burgundy-700 hover:underline">Upgrade</Link>
        </div>
      </div>

      {/* Create */}
      <form onSubmit={createWedding} className="mt-8 rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-burgundy-900">Create a New Wedding Website</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Groom's Name</label>
            <input required className={inputCls} value={form.groomName}
                   onChange={(e) => setForm({ ...form, groomName: e.target.value })} placeholder="e.g. Sai Kumar" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Bride's Name</label>
            <input required className={inputCls} value={form.brideName}
                   onChange={(e) => setForm({ ...form, brideName: e.target.value })} placeholder="e.g. Priya Sharma" />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Wedding Date</label>
            <input type="date" className={inputCls} value={form.date}
                   onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        {form.groomName && form.brideName && (
          <p className="mt-3 text-sm text-stone-500">
            Your address will be{' '}
            <strong className="text-burgundy-800">
              {slugify(`${form.groomName.split(' ')[0]}-${form.brideName.split(' ')[0]}`)}.welcomewedding.in
            </strong>{' '}
            (editable in the editor)
          </p>
        )}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        <button disabled={creating} className="mt-4 rounded-full bg-burgundy-700 px-6 py-2.5 font-semibold text-white hover:bg-burgundy-800 disabled:opacity-60">
          {creating ? 'Creating…' : 'Create Wedding'}
        </button>
      </form>

      {/* List */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {weddings === null && <p className="text-stone-500">Loading…</p>}
        {weddings?.length === 0 && (
          <p className="text-stone-500">No weddings yet — create your first one above.</p>
        )}
        {weddings?.map((w) => (
          <article key={w.id} className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
            <p className="font-script text-3xl text-burgundy-700">{w.groom?.name} & {w.bride?.name}</p>
            <p className="mt-1 text-sm text-stone-500">
              {w.weddingDate ? new Date(w.weddingDate?.toDate ? w.weddingDate.toDate() : w.weddingDate).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Date not set'}
            </p>
            <p className="mt-1 text-xs text-stone-400">{w.slug}.welcomewedding.in</p>
            <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${w.published ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
              {w.published ? 'Published' : 'Draft'}
            </span>
            <div className="mt-4 flex gap-2">
              <Link to={`/app/weddings/${w.id}`} className="flex-1 rounded-full bg-burgundy-700 py-2 text-center text-sm font-medium text-white hover:bg-burgundy-800">
                Edit Website
              </Link>
              <Link to={weddingUrl(w.slug)} className="flex-1 rounded-full border border-burgundy-600 py-2 text-center text-sm font-medium text-burgundy-700 hover:bg-burgundy-50">
                Preview
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
