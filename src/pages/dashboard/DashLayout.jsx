import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-gold-200 bg-white/80 backdrop-blur sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/app" className="flex items-baseline gap-2">
            <span className="font-script text-2xl text-burgundy-700">Welcome</span>
            <span className="font-display text-xs font-bold tracking-[0.22em] text-burgundy-900">WEDDING · DASHBOARD</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline text-stone-500">{user?.email}</span>
            <Link to="/" className="text-burgundy-700 hover:underline">View Site</Link>
            <button onClick={logout} className="text-stone-500 hover:text-burgundy-700">Logout</button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
