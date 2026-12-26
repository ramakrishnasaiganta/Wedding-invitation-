import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login, loginWithGoogle, firebaseReady, enterDemoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.from || '/app';

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await login(email, password);
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally { setBusy(false); }
  }

  async function google() {
    setBusy(true); setError('');
    try {
      await loginWithGoogle();
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally { setBusy(false); }
  }

  const inputCls = 'w-full rounded-xl border border-gold-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-burgundy-500';

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-gold-200 bg-white p-8 shadow-sm">
        <p className="text-center font-script text-4xl text-burgundy-700">Welcome back</p>
        <h1 className="mt-1 text-center font-display text-2xl font-bold text-burgundy-900">Login to Welcome Wedding</h1>
        {!firebaseReady && (
          <div className="mt-4 rounded-xl bg-cream px-4 py-3 text-xs text-stone-600">
            Demo build: no Firebase project is connected yet, so live login is disabled.
            Use demo mode to preview the dashboard.
          </div>
        )}
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Email</label>
            <input type="email" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500">Password</label>
            <input type="password" required className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button disabled={busy || !firebaseReady} className="w-full rounded-full bg-burgundy-700 py-3 font-semibold text-white hover:bg-burgundy-800 disabled:opacity-50">
            {busy ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <button onClick={google} disabled={busy || !firebaseReady} className="mt-3 w-full rounded-full border border-gold-300 py-3 text-sm font-medium text-stone-700 hover:bg-cream disabled:opacity-50">
          Continue with Google
        </button>
        {!firebaseReady && (
          <button
            onClick={() => { enterDemoMode(false); navigate(next, { replace: true }); }}
            className="mt-3 w-full rounded-full bg-gold-500 py-3 text-sm font-semibold text-burgundy-950 hover:bg-gold-400"
          >
            Preview Dashboard (Demo Mode)
          </button>
        )}
        <p className="mt-5 text-center text-sm text-stone-500">
          New here? <Link to="/register" className="font-medium text-burgundy-700">Create your account</Link>
        </p>
      </div>
    </div>
  );
}
