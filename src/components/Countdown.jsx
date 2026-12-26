import { useEffect, useState } from 'react';

function diff(target) {
  const ms = new Date(target).getTime() - Date.now();
  if (Number.isNaN(ms)) return null;
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true };
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    past: false,
  };
}

export default function Countdown({ target, labels }) {
  const L = labels || { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', married: 'Just Married!' };
  const [t, setT] = useState(() => diff(target));
  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);
  if (!t) return null;
  if (t.past) {
    return <p className="font-script text-4xl text-burgundy-700">{L.married}</p>;
  }
  const cells = [
    [t.days, L.days], [t.hours, L.hours], [t.minutes, L.minutes], [t.seconds, L.seconds],
  ];
  return (
    <div className="flex justify-center gap-3 sm:gap-4">
      {cells.map(([v, label]) => (
        <div key={label} className="w-16 sm:w-20 rounded-2xl border border-gold-300 bg-white/80 py-3 shadow-sm">
          <div className="font-display text-2xl sm:text-3xl font-bold text-burgundy-800">
            {String(v).padStart(2, '0')}
          </div>
          <div className="text-[11px] uppercase tracking-widest text-stone-500">{label}</div>
        </div>
      ))}
    </div>
  );
}
