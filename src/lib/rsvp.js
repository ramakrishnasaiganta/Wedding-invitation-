// RSVP validation + submission.
//
// Rules enforced here AND in firestore.rules (defence in depth):
//  - guestName 2..80 chars
//  - phone: Indian 10-digit mobile, or international 10..15 digits
//  - attendanceStatus in attending | not_attending | maybe
//  - guestCount integer 0..50 (additional guests besides the respondent)
//  - message optional, max 500 chars
// Duplicate protection: one RSVP per phone number per wedding — checked
// against Firestore (when configured) and remembered in localStorage.
import {
  collection, addDoc, getDocs, query, where, limit, serverTimestamp,
} from 'firebase/firestore';
import { db, firebaseReady } from '../firebase/config';

export function validateRsvp(data) {
  const errors = {};
  const name = (data.guestName || '').trim();
  if (name.length < 2 || name.length > 80) errors.guestName = 'Please enter your full name.';
  const phone = (data.phone || '').replace(/[\s-]/g, '');
  if (!/^(\+91)?[6-9]\d{9}$/.test(phone) && !/^\+?\d{10,15}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!['attending', 'not_attending', 'maybe'].includes(data.attendanceStatus)) {
    errors.attendanceStatus = 'Please choose whether you will attend.';
  }
  const count = Number(data.guestCount);
  if (!Number.isInteger(count) || count < 0 || count > 50) {
    errors.guestCount = 'Guest count must be between 0 and 50.';
  }
  if ((data.message || '').length > 500) errors.message = 'Message is too long (max 500 characters).';
  return errors;
}

export function normalisePhone(phone) {
  const p = (phone || '').replace(/[\s-]/g, '');
  return p.startsWith('+91') ? p.slice(3) : p.replace(/^\+/, '');
}

const lsKey = (weddingId, phone) => `ww_rsvp_${weddingId}_${phone}`;

export async function submitRsvp(weddingId, data) {
  const errors = validateRsvp(data);
  if (Object.keys(errors).length) return { ok: false, errors };

  const phone = normalisePhone(data.phone);
  if (localStorage.getItem(lsKey(weddingId, phone))) {
    return {
      ok: false,
      errors: { phone: 'An RSVP from this phone number was already submitted for this wedding.' },
    };
  }

  const payload = {
    weddingId,
    guestName: data.guestName.trim(),
    phone,
    attendanceStatus: data.attendanceStatus,
    guestCount: Number(data.guestCount) || 0,
    message: (data.message || '').trim(),
  };

  if (firebaseReady && db) {
    const dup = await getDocs(
      query(collection(db, 'weddings', weddingId, 'guests'), where('phone', '==', phone), limit(1))
    );
    if (!dup.empty) {
      localStorage.setItem(lsKey(weddingId, phone), '1');
      return {
        ok: false,
        errors: { phone: 'An RSVP from this phone number was already submitted for this wedding.' },
      };
    }
    await addDoc(collection(db, 'weddings', weddingId, 'guests'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } else {
    // Demo mode (no Firebase project yet): keep the response locally so
    // the flow can be reviewed end to end. Nothing leaves the browser.
    const store = JSON.parse(localStorage.getItem('ww_demo_rsvps') || '[]');
    store.push({ ...payload, createdAt: new Date().toISOString() });
    localStorage.setItem('ww_demo_rsvps', JSON.stringify(store));
  }

  localStorage.setItem(lsKey(weddingId, phone), '1');
  return { ok: true, demo: !firebaseReady };
}

/** Owner-side export helper: guests -> CSV string (dashboard uses this). */
export function guestsToCsv(guests) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Guest Name', 'Phone', 'Attending', 'Additional Guests', 'Message', 'Submitted At'],
    ...guests.map((g) => [
      g.guestName, g.phone, g.attendanceStatus, g.guestCount, g.message,
      g.createdAt?.toDate ? g.createdAt.toDate().toISOString() : g.createdAt || '',
    ]),
  ];
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}
