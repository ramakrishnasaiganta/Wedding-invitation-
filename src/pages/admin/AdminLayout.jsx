import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-burgundy-800 bg-burgundy-950 text-ivory sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <span className="font-display text-sm font-bold tracking-[0.2em]">WELCOME WEDDING · ADMIN</span>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline text-burgundy-200">{user?.email}</span>
            <Link to="/" className="hover:text-gold-300">View Site</Link>
            <button onClick={logout} className="text-burgundy-200 hover:text-gold-300">Logout</button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
