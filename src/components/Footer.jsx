import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-burgundy-950 text-burgundy-100 mt-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-script text-3xl text-gold-300">Welcome</span>
            <span className="font-display font-bold tracking-[0.22em] text-sm">WEDDING</span>
          </div>
          <p className="mt-3 text-sm text-burgundy-200">Your Wedding. Your Story. Your Own Website.</p>
          <p className="mt-2 text-xs text-burgundy-300">Developed by Ganta Solutions</p>
        </div>
        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-3">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/templates" className="hover:text-gold-300">Wedding Templates</Link></li>
            <li><Link to="/pricing" className="hover:text-gold-300">Pricing</Link></li>
            <li><Link to="/features" className="hover:text-gold-300">Features</Link></li>
            <li><Link to="/w/sai-priya" className="hover:text-gold-300">View a Live Demo</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-gold-300">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-gold-300">Contact</Link></li>
            <li><Link to="/faq" className="hover:text-gold-300">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-semibold text-gold-300 mb-3">Get Started</h4>
          <p className="text-sm text-burgundy-200">Create your wedding website in minutes — your own subdomain, RSVP, gallery and more.</p>
          <Link to="/register" className="inline-block mt-3 rounded-full bg-gold-500 px-4 py-2 text-sm font-semibold text-burgundy-950 hover:bg-gold-400">
            Start Free
          </Link>
        </div>
      </div>
      <div className="border-t border-burgundy-800 py-4 text-center text-xs text-burgundy-300">
        © {new Date().getFullYear()} Welcome Wedding · A Ganta Solutions product
      </div>
    </footer>
  );
}
