# Sunanda Makeover — Makeup, Skin, Hair & Nail studio, Puri — website + admin panel

Studio at Balagandi Chaka, near Mausima Lane, Puri, Odisha 752001 (owner: Sunanda Sahu).
Node 20 · Express 5 · SQLite (better-sqlite3) · EJS templates. No build step.

## Run locally

```bash
npm install
npm start            # http://localhost:3000   admin: http://localhost:3000/admin
```

Default admin login: **admin / sunanda@123** — change it after the first login (Admin → Change password),
or set `ADMIN_USER` / `ADMIN_PASSWORD` before the first start.
Data lives in `data/sunanda.db` (set `DATA_DIR` to move it). Uploaded photos and videos go to `public/uploads/`.

## What's included

**Website**
- Home page: peacock-teal, berry and gold theme (from the salon's peacock wallpaper and green-gold signboard), hero photo
  collage of their own work, Google rating card (4.2 from 54), "Book in a minute" bar, service groups, most-booked services,
  meet the owner, academy, gallery, Google reviews, map and a call-to-action banner.
- Services & Prices: 10 services in 4 groups (Makeup & Bridal, Hair, Skin, Nails), each with its own page.
- Academy: "Professional Makeup Course — Basic to Advance" (from the signboard), with its own page and an enquiry tab on the booking form.
- Gallery: 16 of the client's photos with filters (Makeup & Bridal, Hair, Nails & Mehendi, Studio). About page and offers page.
- Book an Appointment: live free time slots (2 per slot, 10 AM–8 PM, changeable in the admin), at the studio or at home / venue,
  academy enquiries and general questions, spam trap and rate limit.
- WhatsApp and call buttons everywhere, sticky bottom bar on mobile, Instagram and Facebook links.
- SEO: page titles and descriptions, BeautySalon structured data, sitemap.xml and robots.txt.

**Admin panel (`/admin`)** — dashboard, appointments (filters, day diary, CSV export, phone bookings, clash warnings,
status / price / advance / artist / notes, one-tap WhatsApp reply, confirmation and reminder), and editing of services, courses,
offers, team, gallery, videos, reviews and all website content.

## To confirm with the client

1. **Logo.** The round teal-and-gold "S" logo is a placeholder in the style of the signboard logo. Ask for the original logo file.
2. **Prices** for every service and the **course fee, duration and batch timings**. All show "Ask for price / fee" now.
3. **Service list.** Built from the signboard (Makeup | Skin | Hair | Nail, all skin and hair treatments, all haircuts), the Google
   review tags (mehendi, bridal, party makeup, hairstyle) and the reviews (nail art and extensions, hair straightening).
   Confirm threading / waxing, manicure / pedicure and the skin treatments (a hydra facial / LED machine is in the photos).
4. **Phone / WhatsApp.** The site uses 72056 68038 (from the lead) for both. The signboard shows a different mobile number
   starting with 93 that is not fully readable — confirm which number to show, and the WhatsApp number.
5. **Opening hours and weekly holiday.** Not known. Booking defaults to 10 AM–8 PM every day, 2 clients per slot.
6. **Men / unisex?** Some reviewers are men (haircut). The site does not say ladies-only — confirm.
7. **Owner photo.** The "Meet the team" section shows the logo until Sunanda's photo is added. The beach photo in the folder
   was not used, as it may be personal — confirm if it is Sunanda and whether to use it.
8. **Client photos.** All photos come from the client's folder; confirm the clients shown are happy to appear on the website.
9. **Map pin.** The site uses a Google Maps search for "Sunanda Makeover Balagandi Puri". Replace it with the studio's Maps share link.
10. **Email and YouTube.** The lead has an email address and a YouTube video; neither is shown. Add them in Website content if wanted.
11. **Reviews.** 8 genuine 5★ Google reviews are shown (overall 4.2 from 54). Reviews cut off by Google end with "…".

## Deploying on Vercel

Set the environment variables `SESSION_SECRET` (a long random string), `ADMIN_PASSWORD` and `NODE_ENV=production`.

**Note:** Vercel's file system is temporary. Appointments, admin edits and uploads are stored in `/tmp` and **will be lost**
when the server restarts. For real use, host it on a VPS or Render/Railway with a persistent disk, or move the
database to a hosted service (e.g. Turso) and uploads to cloud storage.
