// Tenant resolution for Welcome Wedding.
//
// A wedding is identified by a unique slug. Resolution order:
//   1. Subdomain:  sai-priya.welcomewedding.in  -> slug "sai-priya"
//      (requires the Cloudflare wildcard setup in docs/DEPLOYMENT.md —
//      Firebase Hosting alone does not do wildcard subdomains)
//   2. Path:       welcomewedding.in/w/sai-priya -> slug "sai-priya"
//      (works on plain Firebase Hosting today)
//   3. Query:      ?slug=sai-priya (local development convenience)
//
// The slug is then resolved through Firestore `domains/{slug}` ->
// weddingId -> `weddings/{weddingId}` (+ events / gallery subcollections).
import { doc, getDoc, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db, firebaseReady } from '../firebase/config';
import { sampleWedding } from '../data/sampleWedding';

const RESERVED_SUBDOMAINS = new Set(['www', 'app', 'admin', 'api', 'mail']);

export function getSlugFromLocation() {
  const host = window.location.hostname;
  if (host.endsWith('welcomewedding.in')) {
    const sub = host.split('.')[0];
    if (sub && !RESERVED_SUBDOMAINS.has(sub) && sub !== 'welcomewedding') {
      return sub;
    }
  }
  const m = window.location.pathname.match(/^\/w\/([a-z0-9-]+)/i);
  if (m) return m[1].toLowerCase();
  const q = new URLSearchParams(window.location.search).get('slug');
  return q ? q.toLowerCase() : null;
}

export function isTenantHost() {
  const host = window.location.hostname;
  if (!host.endsWith('welcomewedding.in')) return false;
  const sub = host.split('.')[0];
  return Boolean(sub && !RESERVED_SUBDOMAINS.has(sub) && sub !== 'welcomewedding');
}

export function weddingUrl(slug) {
  return `/w/${slug}`;
}

/**
 * Resolve a slug to a full wedding object:
 * { id, slug, groom, bride, weddingDate (ISO), venue, events[], gallery[], ... }
 * Falls back to the bundled DEMO wedding for slug "sai-priya" when
 * Firestore is not configured / has no such domain yet.
 */
export async function resolveWeddingBySlug(slug) {
  if (!slug) return null;
  if (firebaseReady && db) {
    try {
      const domainSnap = await getDoc(doc(db, 'domains', slug));
      if (domainSnap.exists()) {
        const { weddingId } = domainSnap.data();
        const wSnap = await getDoc(doc(db, 'weddings', weddingId));
        if (wSnap.exists() && wSnap.data().published) {
          const base = { id: wSnap.id, ...wSnap.data() };
          const [evSnap, galSnap] = await Promise.all([
            getDocs(query(collection(db, 'weddings', weddingId, 'events'), orderBy('date', 'asc'))),
            getDocs(collection(db, 'weddings', weddingId, 'gallery')),
          ]);
          base.events = evSnap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            date: d.data().date?.toDate ? d.data().date.toDate().toISOString() : d.data().date,
          }));
          base.gallery = galSnap.docs.map((d) => d.data().url).filter(Boolean);
          if (base.weddingDate?.toDate) base.weddingDate = base.weddingDate.toDate().toISOString();
          return base;
        }
      }
    } catch (err) {
      console.warn('Tenant resolution via Firestore failed, falling back:', err);
    }
  }
  if (slug === sampleWedding.slug) return { ...sampleWedding, isDemo: true };
  return null;
}
