import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Reveal from '../../components/Reveal';
import { FEATURES } from './siteData';

export default function Features() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-center font-display text-4xl font-bold text-burgundy-900">Features</h1>
      <div className="ww-divider mt-3 text-gold-500">◆</div>
      <p className="mx-auto mt-4 max-w-2xl text-center text-stone-600">
        Everything a modern Indian wedding invitation needs — designed for families,
        built for WhatsApp, priced for everyone.
      </p>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.1} className="h-full">
          <motion.div whileHover={{ y: -5 }} className="h-full rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
            <div className="text-3xl">{f.icon}</div>
            <h2 className="mt-3 font-display text-lg font-semibold text-burgundy-900">{f.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{f.text}</p>
          </motion.div>
          </Reveal>
        ))}
      </div>
      <div className="mt-12 rounded-3xl bg-burgundy-950 px-6 py-10 text-center text-ivory">
        <p className="font-script text-4xl text-gold-300">Ready when you are</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-burgundy-200">
          Your wedding website can be live before your engagement photos come back from the studio.
        </p>
        <Link to="/register" className="mt-6 inline-block rounded-full bg-gold-500 px-7 py-3 font-semibold text-burgundy-950 hover:bg-gold-400">
          Create My Website
        </Link>
      </div>
    </div>
  );
}
