# What's in this build

This package contains your full project with everything from this session
applied on top. It was built directly against the project you uploaded, so
it should drop in cleanly — but review the "Known simplifications" section
below before assuming everything maps 1:1 to what was originally discussed.

## 1. Setup steps — do these first

1. **Do not unzip over your real `.env.local`.** It was deliberately removed
   from this package since it holds live secrets. Add the new variables from
   `ENV_ADDITIONS.txt` to your existing `.env.local` instead.
2. Run the schema migration:
   ```bash
   npm run migrate -- --name announcements_messaging_and_patrons
   ```
3. Add `CRON_SECRET` to Vercel's Environment Variables dashboard too (not
   just your local `.env.local`) — the daily SMS-balance cron job needs it
   there to authenticate itself.
4. Confirm `vercel.json` (new, at the project root) doesn't conflict with
   any existing Vercel config you have — if you already have a
   `vercel.json`, merge the `crons` block into it rather than overwriting.

## 2. New: Announcements — real CRUD, email, and SMS

- `prisma/schema.prisma` — `Announcement` gained `category`, `status`
  (draft/published), `smsBody`, and `isUrgent`. New `MessageLog` model
  tracks every send (channel, recipient count, success/fail count).
- `app/portal/admin/announcements/page.jsx` — fully rebuilt. Compose form
  with a three-tab preview (Public Card / Email / SMS, including live
  character count and SMS segment estimate), Draft/Publish, and per-
  announcement Send Email / Send SMS buttons with results shown inline.
- `app/(site)/announcements/page.jsx` — rebuilt as a real feed (was static
  demo content before), with working category filters.
- `lib/arkesel.js` / `lib/smsUtils.js` — Arkesel SMS sending and balance
  check. `smsUtils.js` is split out deliberately so the segment-counter
  (used in the browser for the preview) never bundles the server-only
  Arkesel API code into client JavaScript.
- `lib/email.js` — added `sendBulkEmail` (individual sends, not BCC, so
  each recipient only sees their own address).
- **SMS-only notice:** SMS is billed per message by Arkesel — this is not
  automatic for every announcement. The admin chooses Send Email / Send SMS
  per announcement, and once sent, it reaches every approved student
  regardless of any per-student preference (per your instruction).

## 3. New: low SMS balance alerting

- `app/api/admin/sms-balance/route.js` — powers the red banner at the top
  of the admin Announcements page when balance drops below the threshold
  (default GHS 20, set via `ARKESEL_LOW_BALANCE_THRESHOLD`).
- `app/api/cron/check-sms-balance/route.js` + `vercel.json` — runs daily
  (8am UTC) and emails every admin account if the balance is low. This is
  separate from the in-app banner so you'll know even if nobody opens the
  admin page that day.
- **Honesty note:** Arkesel's exact v2 balance-check response shape isn't
  fully documented publicly. The code reads `data.data.balance` or
  `data.balance` defensively, but confirm it reads correctly on your first
  real check — if the value comes back `null`, the raw response is logged
  to the server console so you can see the actual field name.

## 4. New: Executives, History, and Patrons — fully admin-managed

- `app/api/admin/executives/`, `app/api/admin/history/`,
  `app/api/admin/patrons/` — full CRUD, each gated to `role: ADMIN`.
- `app/api/admin/uploads/route.js` — shared image upload endpoint (separate
  from your existing public gallery upload) used by the Executive and
  History forms.
- `app/portal/admin/content/executives/page.jsx` — was an empty file in
  your upload; fully built now (add/remove, with photo upload).
- `app/portal/admin/content/history/page.jsx` — new. Includes a section for
  reviewing alumni-submitted entries (`status: PENDING`) with Approve/Reject,
  separate from admin-authored entries (which publish immediately).
- `app/portal/admin/content/patrons/page.jsx` — new. Online donations via
  Support Us still populate this automatically (unchanged). This page adds
  manual entry for offline/cash gifts, plus a show/hide toggle per patron.
  Since `Patron.paymentId` is required and unique in your schema, a manual
  entry creates a placeholder `Payment` row alongside it rather than
  changing that constraint — you'll see it in the `payments` table with a
  reference starting `MANUAL-`.
- **Public pages made dynamic:** `app/(site)/about/page.jsx` (executive
  cards) and `app/(site)/about/history/page.jsx` (timeline) now pull from
  the database instead of hardcoded names.

## 5. Known simplification: Our History page structure

Your original `about/history/page.jsx` had **two different hardcoded
sections** — a zigzag timeline (title/body/year/photo) and a separate
"Past Leadership" grid (name/position/tenure-years/photo). These are
different data shapes, and the `HistoryEntry` model only supports the
first one (matching what the admin History form actually captures).

Rather than inventing a second content type the admin UI doesn't support,
**both sections were merged into one dynamic timeline.** If you want
past-leadership tracking back as its own distinct, differently-shaped
section, that needs a small schema change (a `position` and `tenureYears`
field, or a separate model) — flag it and it's a quick addition.

## 6. Approvals page

- `app/portal/admin/approvals/page.jsx` — now polls every 15 seconds in the
  background (no more manual refreshing to see new registrations), plus a
  manual refresh button with a spin animation and a "last updated Xs ago"
  indicator.

## 7. Dropped: email OTP verification

Per the decision earlier in this session — registration no longer sends a
verification code. The `User.emailVerified` field and `VerificationToken`
model are still in the schema (harmless, unused) rather than being ripped
out, which would have meant another migration for no benefit.

## 8. Not done in this pass (next steps, if wanted)

- The broader "every piece of site text is admin-editable" system (a
  generic `SiteContent` key-value model + editor) — this session focused on
  the structured content (Announcements/Executives/History/Patrons) you
  asked to prioritize. Hero headlines, mission paragraphs, meeting times,
  etc. are still hardcoded in JSX.
- `app/portal/admin/content/page.jsx` (the Content Management landing page)
  wasn't redesigned — it already links to Executives/History/Patrons/
  Gallery correctly from earlier work, but doesn't yet surface Announcements
  as a card there.
