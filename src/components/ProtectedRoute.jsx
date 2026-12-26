import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false, loginPath = '/login' }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-burgundy-700">
        Loading…
      </div>
    );
  }
  if (!user) {
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }
  if (adminOnly && !isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-burgundy-800">Admin access required</h1>
        <p className="mt-3 text-stone-600">
          This area needs the <code>admin</code> custom claim on your account.
          Claims are granted server-side via the <code>setAdminClaim</code> Cloud Function —
          see docs/DEPLOYMENT.md.
        </p>
      </div>
    );
  }
  return children;
}
