# Pax Romana GCTU Platform: Test Report

**Date:** 6 December 2026
**Tested on:** a local copy of the platform (development server, plus a production build), with a local database. Nothing was sent to real people: emails were captured instead of sent, no SMS credit was used, and no files were uploaded to the society's Cloudinary account.

## Summary

The platform works. Every page, every user flow, and every security check that could be run locally passed after fixes. Testing found **4 problems, all fixed**. There are **3 things to know** that are not bugs. Some things can only be tested once the live accounts exist (real payments, SMS, email delivery, the live database); these are listed at the end and should be checked during launch.

| Area | Checks | Result |
|---|---|---|
| Production build | Full build of every page | ✅ Builds cleanly |
| Database | Schema, 20 migrations, row-level security on all 22 tables | ✅ All pass |
| Core logic (unit tests) | 20 tests: two-step codes, dues maths, uploads, emails, PDFs, validation | ✅ 20 / 20 |
| End-to-end (real requests) | 240 checks across 17 areas (below) | ✅ All pass after fixes |
| Visual (real browser) | 38 pages × desktop and phone = 76 page views | ✅ All render; 4 issues fixed |
| Speed (production build) | Public pages | ✅ Under 0.03 s each (cached) |
| Secrets | Repository and history | ✅ No real keys committed |

## 1. What was tested

### Static checks
- The production build (`next build`) completes with no errors.
- The Prisma schema is valid, and all 20 migrations apply.
- Content definitions and their previews agree (`npm run check:content`).
- Every one of the 22 database tables has row-level security on, and Supabase's public roles have no access (`npm run check:rls`).
- No secrets are in the repository or its history. `.env` and `.env.local` are git-ignored, and `ENV_ADDITIONS.txt` has placeholders only.

### Core logic (20 unit tests)
- **Two-step sign-in:**
  - codes match the official RFC 6238 test values
  - codes from up to 30 seconds early or late are accepted; older ones are refused
  - a code can't be used twice
  - the stored secret is encrypted, and tampering is detected
  - recovery codes work once only
- **Dues maths:**
  - owing, paid ahead, a rate change part-way, membership ending, joining late, and no rate set
- **Uploads:**
  - real photos and videos are recognised by their contents
  - SVG, HTML and ZIP files disguised as photos are refused
  - size limits apply
  - cut-short uploads are refused
- **Emails:**
  - all four announcement designs make HTML in a title or text harmless
  - unsubscribe links are added correctly
  - an unknown design falls back to Classic
- **Validation:** announcements, passwords (length, common passwords, built from the person's name) and Ghana phone numbers.
- **PDFs:**
  - receipts and reports render
  - amounts are written in words ("One thousand, two hundred and fifty Ghana cedis and fifty pesewas only")
  - Ghanaian letters such as Ɛ and Ɔ print safely

### End-to-end: 240 checks, as real users would do it

| Area | What was checked |
|---|---|
| Public pages (26) | All 19 public pages load, plus `robots.txt`, `sitemap.xml`, the 404 page, the JSON-LD organisation data and the footer newsletter form. The sitemap lists no private pages. |
| Security headers (8) | Content security policy, no plugins, nosniff, clickjacking protection, referrer policy, permissions policy, no "X-Powered-By". The admin invitation page never leaks its link. HSTS is on in production. |
| Signed-out access (36) | Every admin and student page sends you to sign in. Every admin, student and scheduled-job API refuses visitors. |
| Registration & approval (16) | Bad name, email, phone, future start month, weak password and duplicate email are refused. A pending member can't sign in. An admin approves, the member gets the approval email and can sign in, the membership end date is set (start + 51 months), and the approval is logged. |
| Role separation (35) | A student can't use any admin page or API. An admin is sent to the admin portal. A student can edit their own details but can't make themselves admin, extend their membership, or take another member's email. Every student and admin page loads. |
| Sign-in security (7) | Wrong password and unknown email get the same answer. The account locks after repeated wrong passwords, and the lock is logged. Sign-in can't redirect to another website. Requests from other websites are blocked. SQL injection text is harmless. |
| Password reset & change (13) | The reset gives the same answer for unknown emails. The link works once. The new password works and the old one doesn't. A made-up link is refused. Changing a password needs the current one. An admin's other devices lose access immediately. |
| Dues & payments (16) | Set a dues rate (bad values refused). Record a cash payment (negative amounts and admin accounts refused). The receipt email goes out and the member's balance updates. The member downloads their PDF receipt; another member, or a visitor, can't open it. CSV and PDF reports. Paystack messages with a forged or missing signature are rejected, and a made-up payment reference is never recorded. |
| Finance (11) | Money in and money out are recorded, and bad entries are refused. Voiding needs a reason, can't be done twice, and the record is kept. The report leaves out voided entries. CSV and PDF exports. Spreadsheet formulas in descriptions are neutralised. |
| Announcements & newsletter (20) | Public, members-only and draft announcements each appear only where they should. HTML in an announcement shows as text, not code. Subscribing sends a welcome email, and subscribing twice is harmless. Sending an announcement emails members and subscribers, and only subscribers get an unsubscribe link. Sends are logged. A forged unsubscribe link is refused; the real one works. |
| Contact & stories (8) | The contact form saves the message and emails the society inbox. Spam bots are caught by a hidden field. Fields are validated, and sending is rate-limited. A shared story waits for review before appearing. |
| Uploads (6) | SVG and HTML disguised as photos are refused on every upload route. Visitors can't upload. Oversized files get a clear "too large" message. |
| Admin team & two-step sign-in (19) | Invite a new admin: the email has a join link that works once. A student can't invite anyone. Two-step setup shows a QR code, and a wrong code doesn't turn it on. The secret is stored encrypted and the recovery codes hashed. A password alone is no longer enough, a wrong code is refused, and the right code works. A recovery code works once. Another admin can reset it. A removed admin loses access immediately, even on an open session. You can't remove yourself. |
| Activity log (16) |
| Clean-up (1) | Every test account and record was removed afterwards. | All 12 kinds of action tested above were recorded. CSV and PDF exports work. There is no way to delete entries. |
| Scheduled job (2) | The daily job and the database keep-alive run with the secret and refuse without it. |

### Visual check in a real browser
- **What was checked:** 38 pages, on desktop (1366 px) and phone (390 px), in Chrome:
  - errors in the browser console
  - broken images and failed requests
  - content wider than the screen
  - form fields without labels for screen readers
- **Result:** no page has console errors, broken images, failed requests, or content wider than the screen.

## 2. Problems found and fixed

1. **Oversized uploads showed "Upload failed."** A photo over about 8 MB gave a generic error, because the upload was cut short before it reached the code that explains the 4 MB limit. All three upload routes now answer "The file is too large… under 4 MB" (`readUploadForm` in `lib/uploadCheck.js`).
2. **The email previews in Content Management loaded with an error.** The previews built their links differently on the server and in the browser, so React reported a mismatch on the Emails page. The same pattern was fixed in all three preview components.
3. **Form fields screen readers couldn't name.** These fields had visible labels that weren't linked to their boxes, or no label at all:
   - the footer newsletter box (on every public page)
   - the Support Us donation form
   - the student profile form, including the password fields
   - the search boxes on Dues and Activity Log

   All are linked now.
4. **Student portal pages had two main headings.** The sidebar's "Student Portal" was marked as the page heading. It's now plain text, so each page has one main heading.

## 3. Things to know (not bugs)

- **A student's other devices sign out within 10 minutes of a password change, not instantly.** Admin sessions are checked against the database on every request and close at once. Student sessions are checked every 10 minutes to keep the portal fast. That's a deliberate trade-off. It can be made instant for students too, at the cost of one database read per page.
- **`npm audit` reports 6 advisories** (1 moderate, 5 high), in packages that come with Next.js 15 (PostCSS) and Prisma 6 (`effect`). None of them can be reached while the site runs. They close with the planned upgrades in `docs/UPGRADE_PLAN.md`.
- **This computer's terminal has `NODE_TLS_REJECT_UNAUTHORIZED=0` set**, which turns off HTTPS certificate checks for anything run from it. It isn't in the project or on Vercel, so the live site is unaffected. It's worth removing from your shell set-up.

Smaller notes:
- Admin pages use the sidebar's "Admin Portal" as their main heading.
- The content security policy still allows inline scripts (see `HANDOFF.md` §13).
- In development, each page is slow the first time it's opened while it compiles. That doesn't happen in production.

## 4. Not tested yet: check during launch

These need the society's live accounts, or real devices:

| What | How to check at launch |
|---|---|
| A real Paystack payment | With Paystack **test** keys: pay dues and make a donation by card and by mobile money. Confirm the receipt, the balance, and that the webhook arrives (Paystack dashboard → Webhooks). Then switch to live keys and make one small real payment. |
| SMS (Arkesel) | Send one announcement by SMS to an exco member's number. Check the sender name and the balance warning. |
| Email delivery | With the domain mail: register a test account, then check the approval, reset and receipt emails reach the inbox (not spam). Set up SPF, DKIM and DMARC. |
| Photo uploads to Cloudinary | Upload one photo in Gallery and one executive photo. |
| The live database | ✅ Done 7 Dec 2026: all 20 migrations applied to the new Supabase project (eu-west-1), and `npm run check:rls` passed. The local admin and student accounts and the gallery (1 album, 3 photos) were copied there. |
| Vercel | Set every environment variable (`HANDOFF.md` §9), deploy, and check that the daily job runs (Settings → Cron Jobs). |
| Other browsers and real phones | Open the site in Safari (iPhone), Chrome (Android) and Firefox. |
| Screen readers, heavy traffic | Not tested. Fine for a society site; worth doing if the site grows. |

## 5. How to repeat these tests

The test scripts used here are kept outside the project. Ask the developer for them, or add them to a `tests/` folder:
- `unit.test.cjs`: core logic. Run with `node --test`.
- `e2e.mjs`: the 240 end-to-end checks against a running dev server. It creates its own test accounts and deletes them afterwards.
- `visual.mjs`: the browser pass, with screenshots of every page.

Before every release, at least run:

```bash
npm run build && npm run check:content && npm run check:rls
```
