export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-center font-display text-4xl font-bold text-burgundy-900">About Us</h1>
      <div className="ww-divider mt-3 text-gold-500">◆</div>
      <p className="mt-8 text-lg leading-relaxed text-stone-700">
        <span className="font-script text-3xl text-burgundy-700">Welcome Wedding</span> was born
        from a simple observation: Indian weddings are grand, joyful and deeply personal —
        but the invitations were still paper cards and forwarded PDFs. We give every couple
        what the celebration deserves: their own website, at their own address, telling
        their own story.
      </p>
      <p className="mt-4 leading-relaxed text-stone-600">
        From the haldi at home to the reception hall, a Welcome Wedding site carries your
        countdown, your ceremonies, your photos and your venue directions — and brings back
        organised RSVPs instead of a hundred phone calls. We design in the colours of Indian
        weddings: burgundy, champagne gold, ivory and rose gold, and we write in the
        languages families actually speak, starting with Telugu and English.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[
          ['Our Mission', 'Make a premium digital invitation affordable for every Indian couple — starting at ₹499.'],
          ['Our Craft', 'Designer templates, careful typography and fast, phone-first pages that open beautifully on WhatsApp.'],
          ['Our Promise', 'Your data stays yours. Guests see only what you publish; RSVPs are visible only to you.'],
        ].map(([t, d]) => (
          <div key={t} className="rounded-3xl border border-gold-200 bg-white p-6 shadow-sm">
            <h3 className="font-display text-lg font-semibold text-burgundy-900">{t}</h3>
            <p className="mt-2 text-sm text-stone-600">{d}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-stone-500">
        Welcome Wedding is developed and operated by <strong>Ganta Solutions</strong>.
      </p>
    </div>
  );
}
