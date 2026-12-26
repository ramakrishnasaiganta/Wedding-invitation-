// Bundled DEMO wedding (mirrors seed/sample-wedding.json). Used so the
// sample tenant site /w/sai-priya works before any Firebase project or
// seed data exists. Clearly flagged isDemo.
export const sampleWedding = {
  id: 'demo-sai-priya',
  slug: 'sai-priya',
  isDemo: true,
  published: true,
  templateId: 'traditional-telugu',
  language: 'en',
  groom: { name: 'Sai Kumar', father: 'Ramesh Kumar', mother: 'Lakshmi Devi', about: 'Software engineer, Hyderabad' },
  bride: { name: 'Priya Sharma', father: 'Anil Sharma', mother: 'Sunita Sharma', about: 'Doctor, Vijayawada' },
  welcomeMessage:
    'With the blessings of our families, we invite you to celebrate the beginning of our forever.',
  weddingDate: '2027-02-12T10:30:00+05:30',
  venue: {
    name: 'Sri Sai Convention Hall',
    address: 'MG Road, Vijayawada, Andhra Pradesh 520010',
    mapsUrl: 'https://maps.google.com/?q=Sri+Sai+Convention+Hall+Vijayawada',
  },
  coverImage: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1600&q=80',
  videoUrl: '',
  events: [
    { name: 'Haldi', date: '2027-02-10T08:00:00+05:30', venue: "Bride's Residence, Vijayawada", mapsUrl: 'https://maps.google.com/?q=Vijayawada', description: 'Turmeric ceremony with family and close friends.' },
    { name: 'Mehendi & Sangeet', date: '2027-02-11T17:00:00+05:30', venue: 'Sri Sai Convention Hall', mapsUrl: 'https://maps.google.com/?q=Sri+Sai+Convention+Hall+Vijayawada', description: 'An evening of mehendi, music and dance.' },
    { name: 'Wedding (Muhurtham)', date: '2027-02-12T10:30:00+05:30', venue: 'Sri Sai Convention Hall', mapsUrl: 'https://maps.google.com/?q=Sri+Sai+Convention+Hall+Vijayawada', description: 'The main wedding ceremony. Muhurtham at 10:47 AM.' },
    { name: 'Reception', date: '2027-02-13T19:00:00+05:30', venue: 'Sri Sai Convention Hall', mapsUrl: 'https://maps.google.com/?q=Sri+Sai+Convention+Hall+Vijayawada', description: 'Reception and dinner. Your blessings are the greatest gift.' },
  ],
  gallery: [
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1200&q=80',
    'https://images.unsplash.com/photo-1591604466107-ec97de577aff?w=1200&q=80',
    'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=80',
    'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80',
  ],
};
