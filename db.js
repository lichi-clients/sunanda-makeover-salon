// SQLite database: schema + first-run seed data for Sunanda Makeover — Makeup, Skin, Hair & Nail studio, Balagandi Chaka, Puri.
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

// Vercel's filesystem is read-only except /tmp (and /tmp is wiped between instances).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/sunanda-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'sunanda.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, category TEXT DEFAULT '', icon TEXT DEFAULT 'sparkle',
  summary TEXT DEFAULT '', description TEXT DEFAULT '', points TEXT DEFAULT '', price TEXT DEFAULT '', duration TEXT DEFAULT '',
  image TEXT DEFAULT '', is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, badge TEXT DEFAULT '', duration TEXT DEFAULT '',
  schedule TEXT DEFAULT '', summary TEXT DEFAULT '', description TEXT DEFAULT '', syllabus TEXT DEFAULT '', plan TEXT DEFAULT '',
  best_for TEXT DEFAULT '', fee TEXT DEFAULT '', certificate TEXT DEFAULT '', image TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, badge TEXT DEFAULT '', price TEXT DEFAULT '', old_price TEXT DEFAULT '',
  details TEXT DEFAULT '', valid_till TEXT DEFAULT '', image TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS team (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, role TEXT DEFAULT '', bio TEXT DEFAULT '', specialties TEXT DEFAULT '',
  photo TEXT DEFAULT '', bookable INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY, image TEXT NOT NULL DEFAULT '', caption TEXT DEFAULT '', category TEXT DEFAULT 'Salon',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reels (
  id INTEGER PRIMARY KEY, title TEXT DEFAULT '', video TEXT NOT NULL DEFAULT '', poster TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER DEFAULT 5, text TEXT NOT NULL, tag TEXT DEFAULT '', active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY, kind TEXT DEFAULT 'appointment', source TEXT DEFAULT 'website',
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT DEFAULT '',
  service TEXT DEFAULT '', course TEXT DEFAULT '', appt_date TEXT DEFAULT '', appt_time TEXT DEFAULT '',
  artist_pref TEXT DEFAULT '', people TEXT DEFAULT '', location TEXT DEFAULT '', address TEXT DEFAULT '', message TEXT DEFAULT '',
  status TEXT DEFAULT 'new', price_quoted TEXT DEFAULT '', advance TEXT DEFAULT '',
  artist_id INTEGER REFERENCES team(id) ON DELETE SET NULL, notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS appt_date_idx ON appointments (appt_date, appt_time);
`);

const DEFAULT_SETTINGS = {
  business_name: 'Sunanda Makeover',
  tagline: 'Makeup, Skin, Hair & Nail studio at Balagandi Chaka, Puri',
  slogan: 'Makeup · Skin · Hair · Nail',
  ladies_note: '4.2 ★ from 54 Google reviews',
  hero_title: 'Look your best. Feel like a queen.',
  hero_subtitle: 'Bridal and party makeup, mehendi, hairstyles, haircuts and hair straightening, skin treatments, nail art and extensions — by a professional, friendly team at Balagandi Chaka, Puri. We also teach makeup, from basic to advance.',
  hero_image: '/media/photos/bengali-bride.jpg',
  hero_image2: '/media/photos/mehendi-nail-art.jpg',
  hero_image3: '/media/photos/bridal-braid-flowers.jpg',
  about_title: 'Makeup, skin, hair and nails — all in one place in Puri',
  about_text: 'Sunanda Makeover is a makeup, skin, hair and nail studio at Balagandi Chaka, near Mausima Lane, Puri — run by makeup artist Sunanda Sahu.\n\nBrides choose us for flawless, long-lasting makeup that stays fresh through every ritual and photo. Clients come back for our hairstyles and haircuts, mehendi, skin treatments and nail art and extensions — and for a clean, modern studio and a well-trained, welcoming team. We also run a professional makeup course, from basic to advance, for anyone who wants to make a career in beauty.',
  phone: '+91 72056 68038',
  phone2: '',
  whatsapp: '917205668038',
  email: '',
  address: 'Balagandi Chaka, near Mausima Lane, Puri, Odisha 752001',
  hours: '',
  map_link: 'https://www.google.com/maps/search/?api=1&query=Sunanda+Makeover+Balagandi+Puri',
  map_embed: 'Sunanda Makeover, Balagandi, Puri, Odisha',
  google_rating: '4.2',
  google_reviews: '54',
  instagram: 'https://www.instagram.com/sunanda_makeover/',
  facebook: 'https://www.facebook.com/sunandamakeover/',
  youtube: '',
  announcement: 'Wedding season bookings open — bridal makeup, mehendi & hairstyles in Puri',
  open_time: '10:00',
  close_time: '20:00',
  slot_minutes: '30',
  slot_capacity: '2',
  closed_days: '',
  home_service: '1',
};

function seed() {
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);

  if (!db.prepare('SELECT 1 FROM users').get()) {
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(process.env.ADMIN_USER || 'admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'sunanda@123', 10));
  }
  if (db.prepare('SELECT COUNT(*) c FROM services').get().c) return;

  const P = (n) => `/media/photos/${n}.jpg`;
  // Services from the signboard ("Makeup | Skin | Hair | Nail — all types of skin treatment, hair treatment, all hair cut"),
  // the Google review tags (mehendi, bridal makeup, party makeup, hairstyle) and the reviews (nail art and extension,
  // hair straightening, haircut). Photos are the client's own. Prices are left empty until the client confirms them.
  const services = [
    ['Bridal Makeup', 'Makeup & Bridal', 'crown', 'Flawless, long-lasting bridal makeup for your big day.',
      'Your wedding look, planned with you — Odia, Bengali or North Indian style. We match the base, eyes and lips to your skin, your saree or lehenga and your jewellery, and finish with the bridal hairstyle and dupatta setting, so you look and feel like a queen through every ritual and photo.',
      'Look discussion before the wedding\nHD / long-lasting base\nBridal hairstyle and dupatta setting\nAt the studio or at your home / venue', P('bengali-bride'), 1],
    ['Party & Engagement Makeup', 'Makeup & Bridal', 'sparkle', 'Elegant looks that stay fresh all evening.',
      'Engagements, receptions, sangeet and family functions — an elegant, photo-ready look that stays fresh and does not smudge, even after hours of dancing.',
      'Engagement and reception looks\nParty and function makeup\nMakeup for the bride\'s family\nLong-lasting finish', P('party-makeup'), 1],
    ['Hairstyling & Saree Draping', 'Makeup & Bridal', 'comb', 'Bridal buns, braids, curls and neat drapes.',
      'From a flower-decked bridal braid to soft curls and messy buns — hairstyles that suit your face and your outfit, with saree or dupatta draping.',
      'Bridal buns and flower braids\nCurls, waves and open styles\nSaree and dupatta draping\nAccessory setting', P('bridal-braid-flowers'), 1],
    ['Mehendi', 'Makeup & Bridal', 'flower', 'Bridal and party mehendi with rich, dark colour.',
      'Detailed bridal mehendi for hands and feet, and simple, pretty designs for guests, festivals and functions.',
      'Bridal mehendi (hands and feet)\nArabic and traditional designs\nGuest and festival mehendi\nAt the studio or at your venue', P('mehendi-nail-art'), 1],
    ['Haircut & Styling', 'Hair', 'scissors', 'A cut that suits your face, finished with a blow-dry.',
      'Trims, layers, step cuts and new looks, chosen for your hair type and face shape and finished with a blow-dry — for adults and kids.',
      'Trims, layers and step cuts\nKids haircuts\nBlow-dry and styling\nStyling advice', '', 1],
    ['Hair Treatments & Straightening', 'Hair', 'drop', 'Straightening, smoothing, hair spa and colour.',
      'Straight, smooth, frizz-free hair with straightening and smoothing, deep-conditioning hair spa, treatments for hair fall and dandruff, and hair colour.',
      'Hair straightening and smoothing\nHair spa\nHair fall and dandruff treatment\nGlobal colour and highlights', '', 1],
    ['Facials & Skin Treatments', 'Skin', 'leaf', 'Glow facials and advanced skin treatments.',
      'Facials and clean-ups for every skin type, and advanced skin treatments with modern equipment — including hydra facial and LED therapy — for a clear, glowing complexion and pre-bridal skin care.',
      'Facials and clean-ups\nHydra facial and LED therapy\nTan, pigmentation and acne care\nPre-bridal skin plans', P('hydrafacial'), 1],
    ['Threading, Waxing & De-tan', 'Skin', 'brow', 'Neat brows, smooth skin and an even tone.',
      'Precise threading for brows and face, clean and hygienic waxing, and bleach and de-tan for face, arms and back.',
      'Eyebrow and face threading\nArms, legs and full-body waxing\nBleach and de-tan\nClean and hygienic', '', 0],
    ['Nail Art & Extensions', 'Nails', 'nail', 'Gel, acrylic and extensions with beautiful designs.',
      'Long, strong, beautiful nails — gel polish, acrylic and gel extensions, and nail art from simple and elegant to bridal designs.',
      'Gel polish\nAcrylic and gel extensions\nBridal and party nail art\nRefills and removal', '', 1],
    ['Manicure & Pedicure', 'Nails', 'heart', 'Soft hands, happy feet.',
      'Relaxing manicures and pedicures with soaking, scrubbing, massage, nail shaping and polish.',
      'Classic and spa manicure\nSpa pedicure\nNail shaping and polish', '', 0],
  ];
  const sIns = db.prepare('INSERT INTO services (title, slug, category, icon, summary, description, points, image, is_featured, sort) VALUES (?,?,?,?,?,?,?,?,?,?)');
  services.forEach((s, i) => sIns.run(s[0], slugify(s[0]), s[1], s[2], s[3], s[4], s[5], s[6], s[7], i));

  // The signboard says "Professionally Makeup Basic To Advance Training". Duration, timings and fee are left to confirm.
  db.prepare('INSERT INTO courses (title, slug, badge, duration, schedule, summary, description, syllabus, plan, best_for, fee, certificate, image, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(
    'Professional Makeup Course — Basic to Advance', 'professional-makeup-course', 'Admissions open', 'Ask for duration', 'Ask for the next batch',
    'Learn makeup from basic to advance with hands-on practice and a certificate.',
    'Learn professional makeup step by step with Sunanda and her team — from skin prep and the basics to party, HD and bridal looks. Every lesson is demonstrated first and then practised by you, with guidance at every step, so you finish ready to work on real clients or start your own work.',
    'Skin types and skin prep\nProducts, tools and building your kit\nBase, contouring and highlighting\nEye makeup and lashes\nParty and engagement looks\nHD and bridal makeup\nBasic hairstyles and saree / dupatta draping\nPhotography tips and client handling',
    'Basic: skin prep, products and base\nIntermediate: eyes, lips and party looks\nAdvance: HD and bridal makeup, hairstyles and draping\nFinal: complete looks on models and certificate',
    'Beginners, home makeup artists and anyone who wants a career in beauty', '', 'Certificate of completion from Sunanda Makeover', P('bridal-trio'), 0);

  db.prepare('INSERT INTO team (name, role, bio, specialties, photo, bookable, sort) VALUES (?,?,?,?,?,?,?)').run(
    'Sunanda Sahu', 'Owner & makeup artist',
    'Sunanda leads the studio and does the bridal and party looks herself. Clients describe her as very professional, warm and "a sweetheart" — and the team as well trained and welcoming.',
    'Bridal & party makeup\nHairstyles & mehendi\nNail art & extensions\nMakeup training', '', 0, 0);

  const gIns = db.prepare('INSERT INTO gallery (image, caption, category, is_featured, sort) VALUES (?,?,?,?,?)');
  [
    ['bengali-bride', 'Bridal makeup', 'Makeup & Bridal', 1],
    ['bridal-braid-flowers', 'Bridal flower braid', 'Hair', 1],
    ['mehendi-nail-art', 'Bridal mehendi and nail art', 'Nails & Mehendi', 1],
    ['saree-look', 'Engagement look', 'Makeup & Bridal', 1],
    ['party-makeup', 'Party makeup', 'Makeup & Bridal', 1],
    ['before-after-bride', 'Before and after', 'Makeup & Bridal', 1],
    ['bridal-trio', 'Bridal makeup', 'Makeup & Bridal', 0],
    ['engagement-look', 'Reception look', 'Makeup & Bridal', 0],
    ['before-after-saree', 'Before and after', 'Makeup & Bridal', 0],
    ['side-profile-updo', 'Party hairstyle', 'Hair', 0],
    ['braided-hairstyle', 'Braided hairstyle', 'Hair', 0],
    ['hydrafacial', 'Skin treatment equipment', 'Studio', 0],
    ['salon-station', 'Our studio', 'Studio', 0],
    ['salon-chair', 'Our studio', 'Studio', 0],
    ['product-shelf', 'Professional products', 'Studio', 0],
    ['shop-front', 'Find us at Balagandi Chaka', 'Studio', 0],
  ].forEach((g, i) => gIns.run(P(g[0]), g[1], g[2], g[3], i));

  // Genuine Google reviews, copied from the screenshots the client provided (4.2 ★ from 54 reviews).
  // Text as written (only spelling/capitalisation tidied); reviews cut off by Google end with "…".
  const rev = db.prepare('INSERT INTO reviews (name, rating, text, tag, sort) VALUES (?,?,?,?,?)');
  [
    ['Debasrita Sahoo', 5, 'Thank you so much for making my big day so special! The bridal makeup was flawless, long-lasting, and exactly how I imagined. Everyone complimented me, and I truly felt like a queen on my wedding day. Highly recommend Sunanda for brides-to-be! …', 'Bridal makeup'],
    ['Lopamudra Mohanty', 5, 'I loved my party makeup! It was elegant yet bold, and I got compliments all evening. The look stayed fresh and didn’t smudge even after hours of dancing. Highly recommended.', 'Party makeup'],
    ['Sriya Sharma', 5, 'I felt like a princess for my brother’s wedding. You made me feel so beautiful and I want to thank you. You were so amazing in every way possible and totally professional… Thank you very much 😊❤️ …', 'Makeup & hairstyling'],
    ['Mayuri Rath', 5, 'I’m addicted to their good service… This is my 4th time… Highly recommended this place… For nail art and extension… Beautiful ambience and friendly gesture by staffs… Sunanda is a sweetheart… Very professional with their work… Wish you more success…', 'Nails'],
    ['Sonal Mohapatra', 5, 'The best experience I ever had… Thank you so much for the beautiful makeup and I really appreciate your behaviour and the way you treat your customers… I would like to suggest everyone to visit at least once and I’m sure you all will become permanent customers… Thank you once again.', 'Makeup'],
    ['Omm Prasad Sahoo', 5, 'They actually did a very good job with my sister’s hair… Very well trained staff… Very welcoming… Overall a very good experience with the salon.', 'Hair'],
    ['elysian soles', 5, 'Amazing service, very professional staff and very clean parlour, and budget friendly.', 'Studio'],
    ['Ullash Pradhan', 5, 'Best service 👌👌 best hair cut, thanks mam ❤️', 'Haircut'],
  ].forEach((r, i) => rev.run(r[0], r[1], r[2], r[3], i));
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}
function uniqueSlug(table, base, excludeId) {
  let slug = slugify(base), n = 1;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`);
  while (q.get(slug, excludeId || 0)) slug = `${slugify(base)}-${++n}`;
  return slug;
}
function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

seed();
module.exports = { db, getSettings, slugify, uniqueSlug, DEFAULT_SETTINGS };
