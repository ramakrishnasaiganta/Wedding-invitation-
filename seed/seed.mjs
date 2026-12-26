/**
 * Welcome Wedding — Firestore seed script.
 *
 * Usage:
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json npm run seed
 *
 * Seeds:
 *   - templates/{templateId}            (from seed/templates.json)
 *   - weddings/{demoWeddingId}          (sai-priya DEMO data, published)
 *   - weddings/{id}/events/*            (from seed/sample-wedding.json)
 *   - weddings/{id}/gallery/*           (from seed/sample-wedding.json)
 *   - domains/sai-priya                 (tenant resolution for the demo)
 *
 * The demo wedding is clearly flagged isDemo: true. Demo owner is the
 * placeholder uid "demo-owner" — replace with a real user before launch.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import admin from 'firebase-admin';

const here = dirname(fileURLToPath(import.meta.url));
const templates = JSON.parse(readFileSync(join(here, 'templates.json'), 'utf8'));
const sample = JSON.parse(readFileSync(join(here, 'sample-wedding.json'), 'utf8'));

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to a service-account JSON path.');
  process.exit(1);
}
admin.initializeApp();
const db = admin.firestore();
const now = admin.firestore.FieldValue.serverTimestamp();

for (const t of templates) {
  const { id, ...data } = t;
  await db.collection('templates').doc(id).set({ ...data, updatedAt: now }, { merge: true });
  console.log('template:', id);
}

const weddingRef = db.collection('weddings').doc('demo-sai-priya');
const { events, gallery, ...wedding } = sample;
await weddingRef.set(
  { ...wedding, ownerId: 'demo-owner', createdAt: now, updatedAt: now },
  { merge: true }
);
for (const e of events) {
  await weddingRef.collection('events').add({
    ...e,
    date: admin.firestore.Timestamp.fromDate(new Date(e.date)),
  });
}
for (const url of gallery) {
  await weddingRef.collection('gallery').add({ url, type: 'image', createdAt: now });
}
await db.collection('domains').doc(sample.slug).set({
  slug: sample.slug,
  weddingId: weddingRef.id,
  ownerId: 'demo-owner',
  createdAt: now,
});
console.log('demo wedding + domain seeded:', sample.slug);
process.exit(0);
