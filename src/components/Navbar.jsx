import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/templates', label: 'Templates' },
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-gold-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-script text-3xl text-burgundy-700 leading-none pt-1">Welcome</span>
          <span className="font-display font-bold tracking-[0.22em] text-burgundy-900 text-sm">WEDDING</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-6 text-sm">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `hover:text-burgundy-700 transition ${isActive ? 'text-burgundy-700 font-semibold' : 'text-stone-600'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link to="/app" className="rounded-full bg-burgundy-700 px-4 py-2 text-sm font-medium text-white hover:bg-burgundy-800">
                My Dashboard
              </Link>
              <button onClick={logout} className="text-sm text-stone-500 hover:text-burgundy-700">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-burgundy-700">Login</Link>
              <Link to="/register" className="rounded-full bg-burgundy-700 px-4 py-2 text-sm font-medium text-white hover:bg-burgundy-800">
                Create My Website
              </Link>
            </>
          )}
        </div>
        <button className="lg:hidden text-burgundy-800 text-2xl" onClick={() => setOpen(!open)} aria-label="Menu">
          ☰
        </button>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-gold-200 bg-ivory px-4 py-3 flex flex-col gap-2 text-sm">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="py-1 text-stone-700">
              {l.label}
            </NavLink>
          ))}
          <Link to="/app" onClick={() => setOpen(false)} className="py-1 font-medium text-burgundy-700">My Dashboard</Link>
          <Link to="/login" onClick={() => setOpen(false)} className="py-1 font-medium text-burgundy-700">Login</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="py-1 font-medium text-burgundy-700">Create My Website</Link>
        </nav>
      )}
    </header>
  );
}
