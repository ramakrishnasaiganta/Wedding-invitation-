import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, firebaseReady } from '../firebase/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [claims, setClaims] = useState({});
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(
    () => localStorage.getItem('ww_demo_mode') === '1'
  );

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const token = await fbUser.getIdTokenResult();
        setClaims(token.claims || {});
        setUser(fbUser);
      } else {
        setUser(null);
        setClaims({});
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = useMemo(() => {
    const effectiveUser =
      user ||
      (demoMode
        ? { uid: 'demo-user', email: 'demo@welcomewedding.in', displayName: 'Demo Couple' }
        : null);
    return {
      user: effectiveUser,
      isAdmin: Boolean(claims.admin) || (demoMode && localStorage.getItem('ww_demo_admin') === '1'),
      claims,
      loading,
      firebaseReady,
      demoMode,
      enterDemoMode(admin = false) {
        localStorage.setItem('ww_demo_mode', '1');
        if (admin) localStorage.setItem('ww_demo_admin', '1');
        setDemoMode(true);
      },
      async login(email, password) {
        if (!firebaseReady) throw new Error('Firebase is not configured yet — use demo mode.');
        return signInWithEmailAndPassword(auth, email, password);
      },
      async register(name, email, password) {
        if (!firebaseReady) throw new Error('Firebase is not configured yet — use demo mode.');
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        await setDoc(doc(db, 'users', cred.user.uid), {
          displayName: name,
          email,
          phone: '',
          photoURL: '',
          plan: 'none',
          createdAt: serverTimestamp(),
        });
        return cred;
      },
      async loginWithGoogle() {
        if (!firebaseReady) throw new Error('Firebase is not configured yet — use demo mode.');
        const cred = await signInWithPopup(auth, new GoogleAuthProvider());
        const ref = doc(db, 'users', cred.user.uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            displayName: cred.user.displayName || '',
            email: cred.user.email || '',
            phone: '',
            photoURL: cred.user.photoURL || '',
            plan: 'none',
            createdAt: serverTimestamp(),
          });
        }
        return cred;
      },
      async logout() {
        localStorage.removeItem('ww_demo_mode');
        localStorage.removeItem('ww_demo_admin');
        setDemoMode(false);
        if (firebaseReady && auth.currentUser) await signOut(auth);
      },
    };
  }, [user, claims, loading, demoMode]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
