# Pax Romana GCTU — Next.js Project Scaffold

Generated from the finalized Stitch designs. Static markup has been converted
to JSX and split into shared components + routed pages.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Shared components (`/components`)

| File | Used by |
|---|---|
| `Navbar.jsx` | All public pages, via `app/(site)/layout.jsx` |
| `Footer.jsx` | All public pages, via `app/(site)/layout.jsx` |
| `StudentSidebar.jsx` | All `/portal/student/*` pages, via `app/portal/student/layout.jsx` |
| `AdminSidebar.jsx` | All `/portal/admin/*` pages, via `app/portal/admin/layout.jsx` |

Each sidebar highlights the active link automatically based on the current
route (`usePathname()`), so you don't have to manage "active" state by hand.

## Routing map

Next.js App Router — folder structure = URL structure. The `(site)` folder
is a **route group**: it groups pages under a shared Navbar/Footer layout
without adding `/site` to the URL.

| Route | File | Auth |
|---|---|---|
| `/` | `app/(site)/page.jsx` | Public |
| `/about` | `app/(site)/about/page.jsx` | Public |
| `/about/history` | `app/(site)/about/history/page.jsx` | Public |
| `/announcements` | `app/(site)/announcements/page.jsx` | Public |
| `/gallery` | `app/(site)/gallery/page.jsx` | Public |
| `/support-us` | `app/(site)/support-us/page.jsx` | Public |
| `/contact` | `app/(site)/contact/page.jsx` | Public |
| `/login` | `app/login/page.jsx` | Public (no navbar/footer chrome) |
| `/portal/student` | `app/portal/student/page.jsx` | Student |
| `/portal/student/payments` | `app/portal/student/payments/page.jsx` | Student |
| `/portal/student/profile` | `app/portal/student/profile/page.jsx` | Student (stub) |
| `/portal/admin` | `app/portal/admin/page.jsx` | Admin |
| `/portal/admin/dues` | `app/portal/admin/dues/page.jsx` | Admin (stub) |
| `/portal/admin/announcements` | `app/portal/admin/announcements/page.jsx` | Admin (stub) |
| `/portal/admin/approvals` | `app/portal/admin/approvals/page.jsx` | Admin (stub) |
| `/portal/admin/content` | `app/portal/admin/content/page.jsx` | Admin (stub) |
| `/portal/admin/audit-log` | `app/portal/admin/audit-log/page.jsx` | Admin (stub) |

"Stub" pages have a title + placeholder note — they weren't part of the
Stitch export, so they're ready to build out against the data model in the
site spec, but aren't styled yet.

**Not yet wired up:** actual authentication/route protection. Right now
anyone can visit `/portal/student` or `/portal/admin` directly — middleware-
based auth (checking the NextAuth session and redirecting to `/login` if
missing) is the next step once the auth setup is in place.

## Favicon / branding

The official Pax Romana logo (International Movement of Catholic Students)
was used to generate a full favicon/icon set in `public/`:

- `favicon.ico` — multi-size (16/32/48px) classic favicon
- `icons/favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png`
- `icons/apple-touch-icon.png` (180×180) — iOS home screen icon
- `icons/android-chrome-192x192.png`, `android-chrome-512x512.png` — Android/PWA icons
- `icons/mstile-150x150.png` — Windows tile icon
- `site.webmanifest` — PWA manifest referencing the Android icons
- `browserconfig.xml` — the XML file Windows/Edge reads for tile icon + color

All of this is wired up centrally in `app/layout.jsx` via the Next.js
`metadata` export — nothing needs to be repeated on individual pages.

## Design tokens

`tailwind.config.js` carries over the exact color palette, spacing scale,
and type scale from the Stitch design system (deep blue/gold/cream, Playfair
Display + Inter) as real Tailwind theme values, replacing the per-page
`tailwind.config` CDN scripts Stitch generates.

## Known follow-ups

- Wire up real data (Prisma + Supabase Postgres) in place of the placeholder
  text/numbers on each page
- Add NextAuth.js for login + route protection on `/portal/*`
- Replace `src="https://lh3.googleusercontent.com/..."` placeholder images
  with real uploaded photos (Vercel Blob) once the upload flow exists
- Build out the five admin stub pages against the data model in the site spec


## Cloudinary key

cloud name : 

api key : 

secret: # paxsite
