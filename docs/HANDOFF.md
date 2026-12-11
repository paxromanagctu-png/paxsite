# Pax Romana GCTU platform: handoff

> **A gift from the 2026 batch to Pax Romana GCTU.**
> We hope it serves the society well for many years. Please keep this document up to date when you change the platform.

Written by the 2026 batch, December 2026. Development started 8 August 2026. Lead developer: Frank.

This document has two parts:

- **Part 1, for the executive committee:** what the platform does, and how to run it day to day. No technical knowledge needed.
- **Part 2, for whoever maintains the code:** how it's built, how to set it up, deploy it and change it safely.

**Step-by-step instructions for members and executives are in [`docs/USER_GUIDE.md`](USER_GUIDE.md).** Give that to each new executive committee.

---

## Contents

**Part 1: Running the platform**
1. [What the platform is](#1-what-the-platform-is)
2. [The public website](#2-the-public-website)
3. [The student portal](#3-the-student-portal)
4. [The admin portal](#4-the-admin-portal)
5. [Every academic year: handover checklist](#5-every-academic-year-handover-checklist)
6. [Accounts and services the society owns](#6-accounts-and-services-the-society-owns)

**Part 2: Maintaining the code**

7. [Technology](#7-technology)
8. [Setting up a computer to work on it](#8-setting-up-a-computer-to-work-on-it)
9. [Settings (environment variables)](#9-settings-environment-variables)
10. [How the code is organised](#10-how-the-code-is-organised)
11. [The data](#11-the-data)
12. [How the main features work](#12-how-the-main-features-work)
13. [Security](#13-security)
14. [Deploying](#14-deploying)
15. [Common tasks](#15-common-tasks)
16. [Troubleshooting](#16-troubleshooting)
17. [Current state and what's left](#17-current-state-and-whats-left)

---

# Part 1: Running the platform

## 1. What the platform is

One website that does three jobs:

| | Who uses it | What for |
|---|---|---|
| **Public website** | Anyone | Learn about the society, its history and executives; announcements; gallery; spiritual library; donate; contact; newsletter |
| **Student portal** | Approved members | Pay dues, download receipts, read announcements (including members-only ones), manage their profile |
| **Admin portal** | The executive committee | Approve members, send announcements by email and SMS, manage dues, donations and the society's finances, edit every word and photo on the website, see a log of everything that happens |

There are only two kinds of account: **members** (students) and **admins** (executives).

## 2. The public website

| Page | Address | Notes |
|---|---|---|
| Home | `/` | Full-screen banner slideshow (photos change every 20 s with a 1.5 s fade; shown untinted, sized for each screen and lightly sharpened by Cloudinary, so use photos at least 1920 px wide), introduction, latest highlights |
| About Us | `/about` | Mission and leadership; **Our History** at `/about/history` (members can share stories) and **Past Executives** at `/about/past-executives` |
| Announcements | `/announcements` | Public announcements only; members-only ones appear in the student portal |
| Gallery | `/gallery` | Photo and video albums. Tapping a photo opens a full-screen viewer (`components/PhotoViewer.jsx`): arrows and keys on computers, swipe on phones, thumbnails to jump |
| Spiritual Library | `/library` | Daily readings (`/library/daily-prayers`), St Augustine's Confessions (`/library/confess`), hymns and prayers links |
| Support Us | `/support-us` | Online donations through Paystack; public list of patrons |
| Contact | `/contact` | Messages arrive in the admin portal and by email |
| Privacy Policy | `/privacy-policy` | |
| Register / Log in | `/register`, `/login` | Plus `/forgot-password` |

**Footer:** email, contact page, and Instagram, TikTok and WhatsApp channel icons. Each icon shows only when its link is set (Content Management → Footer & Navbar).

**Every word, link and photo on these pages can be changed in the admin portal** (Content Management), with a preview before saving. No code is needed.

## 3. The student portal

1. A student **registers** at `/register`: name, email, student ID, phone, the month they started at GCTU, and a password. They get a "we've received your registration" email.
2. An admin **approves** them (Member Approvals), and they get a welcome email. If an admin rejects them, they get a polite email and their details are deleted.
3. Once approved they can sign in and see:
   - **Dashboard:** their dues standing, this semester's monthly amount, what they've paid, when their membership ends, the latest announcements, and recent payments.
   - **Announcements:** every published announcement, including members-only ones.
   - **Payments:** pay dues online (card or mobile money through Paystack), see their history, and download a **PDF receipt** for each payment.
   - **Profile:** change their details and password.

**Dues are set per semester.** The exco adds a **dues period** for each semester (or a whole academic year): a name, the amount per month, and the months from school starting to vacating, e.g. *First semester 2026/27, GHS 20 a month, September to December*. A member owes that amount for every month of every period from when they joined until their membership ends. **Months between periods (holidays) are free.**

- **Joining partway through a period:** the member owes only the months from when they were approved.
- **Paying online adds Paystack's fee** (1.95%) on top, so the society receives the full amount. Paying GHS 20 of dues costs the student GHS 20.40. Cash and bank payments recorded by an admin have no fee. Donors on Support Us can choose to cover the fee (ticked by default).

- **Paying more than they owe:** the member chooses whether the extra **pays future months ahead** or is a **gift to the society**.
- **When membership ends:** this is worked out from the enrollment month, 4 years and 3 months by default (Dues → Rules). The login closes automatically when it ends.
- **Reminders:** members get dues reminders before their membership ends, and a goodbye message when it does.

## 4. The admin portal

Sign in at `/login` with an admin account; you land on `/portal/admin`.

| Section | What you do there |
|---|---|
| **Dashboard** | Only what's important and urgent. Four figures (members, money in this month, dues outstanding, SMS credits); the **academic year's finances** with a month-by-month chart; **Needs your attention**, a to-do list that is empty when all is well (people waiting to be accepted as members come first, then two-step sign-in, unread messages, stories to review, low SMS credits, failed scheduled sends, dues not set, missing enrollment dates, memberships ending, drafts); **Announcements & SMS** (scheduled and recently sent); **Latest payments**. Day-to-day history is in the Activity Log, not here |
| **Member Approvals** | Approve or reject registrations (searchable) |
| **Announcements** | **New Announcement** opens a two-part page: write on the left, see it as it will arrive on the right. Choose **Email**, **SMS** or **Both** (both uses one text for the email and the SMS), **now or at a set time**; the preview shows the email, the SMS, or both. **Goes to** is a row of chips you can mix: **Students**, **Exco**, **Newsletter** (subscribers), **Public** (posts it on the public website's announcements and events pages) and **All**. The email goes to the students, exco and newsletter chosen; the SMS to the students and exco chosen who have a phone number (subscribers get the email only). With **Public** you also choose how it is labelled on the website (**Events, Retreats, Meetings or General**, the filters on the Announcements page). Without Public it is only shown to signed-in students. Up to three optional **Links** (a form, a flyer, a map), each with an optional label such as "Register": each goes on its own line at the end of the SMS ("Register: …"); in the email one link is the button and two or more are listed under the message; the website shows them under the announcement. Phones that preview links show the page's picture (the site has a share picture, `app/opengraph-image.jsx`). In the SMS a long link is replaced by the site's own **short link**, `paxromanagctu.com/l/<code>`, which opens the real link (`app/l/[code]/route.js`) and counts the taps, shown per link on the announcement's card (link-preview robots aren't counted). Editing a link keeps its code, so texts already sent open the new address; a removed link's short link opens the Announcements page. Under **People outside the platform** you can add email addresses and Ghana phone numbers for that one send (guests, parents, the chaplain; at most 50 of each, not saved anywhere else); with no chip chosen it goes only to them. The SMS starts with the title in capitals ending with a colon (e.g. `CHOIR PRACTICE:`). Pick an **email design** (Classic, Spotlight, Official letter, Simple note) under the message. You can also save a draft, or post it without sending. **Send…** on an announcement sends it again. Scheduled sends can be cancelled until they go out. The SMS credits left are shown at the top, and a send that the credits can't cover is refused before anything goes out. A message is only published once its send is accepted. The **Newsletter subscribers** tab lists everyone who signed up for email updates (form in every public page's footer and on the Spiritual Library page): search, add someone from a sign-up sheet, remove, CSV. Subscribers receive an announcement's email when **Newsletter** (or **All**) is among its Goes to chips |
| **Content Management** | Edit every page's text and photos, executives, past executives, society people, history stories, gallery albums, patrons, and **every automatic email** (Content → Emails), each with a preview |
| **Messages** | Messages sent through the Contact page. Each is saved here **and** emailed to the society inbox (`CONTACT_INBOX_EMAIL`, or the sending address), with Reply-To set to the sender, so replying to that email answers them. The sender gets an automatic "we received your message" email. Unread ones have a gold dot and appear in Needs your attention; opening one marks it read; **Reply by email** opens your mail app. Limited to 5 messages an hour per sender, with a hidden field that catches spam robots |
| **Dues Management** | Add a **dues period** for each semester (name, amount per month, first and last month). Once a period has started its amount is fixed, so nobody's past dues change; its last month can still be moved if the vacation date changes. A period that hasn't started can be edited or removed. Record cash or bank payments, adjust a member's membership dates, see who owes what. **PDF and CSV reports** |
| **Donations** | Patrons, cash donations, and whether each donor is shown publicly |
| **Finance** | Everything received and spent: dues, donations and gifts, **offerings**, other income, and **spending**. Pick any period (month, academic year, custom dates…). **Money in / Money out** records offerings and spending by hand. Mistakes are **voided with a reason**, never deleted. **PDF report** for the treasurer, plus CSV |
| **Activity Log** | A record of everything that changes on the platform: who did it and when. Nobody can edit or delete entries, admins included. Filter by area, person and date; **PDF or CSV**. Old routine entries are removed **automatically, in code only**: sign-ins after 6 months, website edits and automatic notices after 2 years. Money, members, approvals and admin access are kept for good |
| **Admins & Password** | The admin team, **invite a new admin** by email, remove someone's admin access, your own password, and **two-step sign-in** |

### Two-step sign-in (strongly recommended for every admin)

Admins can see members' details and the society's money records. Turn on two-step sign-in under **Admins & Password → Two-step sign-in**:

1. Scan the QR code. **iPhone:** point the Camera at it and tap "Add verification code in Passwords" (the built-in Passwords app). **Android:** Google Authenticator, then + → Scan a QR code.
2. Type the 6-digit code the phone shows.
3. **Save the 10 recovery codes** somewhere safe, away from your phone. Each one lets you sign in once if you lose your phone.

From then on, signing in asks for your password **and** the current code from the app. If you lose your phone *and* your recovery codes, another admin can reset yours from the admin team list.

**Passkeys (optional, once two-step sign-in is on).** Under the same card, **Add a passkey** saves one on this computer (Windows Hello, Mac Touch ID, Chrome's password manager) or on your phone (the browser shows a QR code to scan). At sign-in, after the password, choose **Use a passkey** and confirm with Face ID, fingerprint or PIN. **Typing the code always stays available**, so an admin whose phone or computer can't do passkeys (or has no Bluetooth for the QR code) just types it. Passkeys only work on `paxromanagctu.com`, not on the `vercel.app` address. Turning two-step sign-in off removes them.

## 5. Every academic year: handover checklist

When a new executive committee takes over:

1. **Outgoing president or secretary:** go to **Admins & Password → Invite an admin** and invite each new executive by email. Each one sets their own password; nobody shares a login.
2. **New executives:** accept the invitation, sign in, and **turn on two-step sign-in**.
3. **Outgoing executives:** a remaining admin removes their access (**Remove**). Their account stays as a member account, and their past actions stay in the Activity Log.
4. Update **Content Management → Executives** (and move the outgoing ones to Past Executives).
5. **Treasurer:**
   - Download the year's **Finance PDF report** (period: the academic year) and the **Dues PDF report** for the records.
   - Add the coming semesters under **Dues → Add dues period**, before each one starts.
6. Make sure the society still controls the accounts in [section 6](#6-accounts-and-services-the-society-owns), and that the logins have been passed on safely, never by WhatsApp or plain email.
7. If someone technical maintains the site, give them this document.

## 6. Accounts and services the society owns

The platform depends on these accounts. **They should belong to a society email address, not a student's personal email,** and be handed over every year.

| Service | What it's for | What happens if it lapses |
|---|---|---|
| **GitHub** (repository `paxromanagctu-png/paxsite`, **public**) | The code, and the **weekly database backups** (section 14) | The site keeps running, but nobody can change it and backups stop. The repository is public: **never put passwords or keys in any file** |
| **Vercel** | Hosts the website, runs the daily job | **The site goes offline** |
| **Supabase** (free plan) | The database (members, payments, content) | **The site stops working.** The free tier pauses after a week without use; the daily job keeps it awake. Free-plan limits: 500 MB database (the site's own data was under 1 MB in December 2026; the rest is Postgres itself), 5 GB a month of egress (data sent from the database to the site). Photos are on Cloudinary, not Supabase. No downloadable backups on the free plan, so GitHub makes them |
| **Paystack** | Online dues and donations | Online payments stop |
| **Cloudinary** | Photos and videos | Images stop loading |
| **Email (SMTP)** account | All automatic emails | Emails stop (registrations, receipts, resets) |
| **Arkesel** | SMS announcements and reminders | SMS stops. The dashboard warns when the balance is low |
| **Domain name** (`paxromanagctu.com`) | The web address (`www.paxromanagctu.com`; the bare domain redirects to it) and the `support@paxromanagctu.com` mailbox, both at Hostinger. DNS: A `@` and CNAME `www` point to Vercel; leave the MX, SPF, DKIM and DMARC records alone or email stops | **The site becomes unreachable.** Email stops too. Renew it every year |
| **Google Search Console** | Shows how the site appears in Google, and which searches find it | Nothing breaks; you just lose the reports |

---

# Part 2: Maintaining the code

## 7. Technology

| Part | What's used |
|---|---|
| Framework | **Next.js 15.5** (App Router), React 19, plain JavaScript (no TypeScript) |
| Styling | Tailwind CSS 3 with the design tokens in `tailwind.config.js` (Material-style names: `primary`, `surface-container-lowest`, `font-headline-md`…) |
| Database | PostgreSQL: **Supabase** in production, **Docker** locally. Accessed only through **Prisma 6** |
| Sign-in | **NextAuth 4** with email and password, JWT sessions (7 days), bcrypt password hashes |
| Payments | **Paystack** (inline checkout in the browser, plus a signed webhook) |
| Email | **nodemailer 10** over SMTP |
| SMS | **Arkesel** |
| Images | **Cloudinary** |
| PDFs | **pdf-lib** (reports and receipts, drawn on the server) |
| Hosting | **Vercel**: a daily job and a 15-minute job for scheduled announcements (`vercel.json`) |
| Backups | **GitHub Actions**, weekly (`.github/workflows/db-backup.yml`) |

## 8. Setting up a computer to work on it

You need Node.js 22, Docker and git.

```bash
git clone git@github.com:paxromanagctu-png/paxsite.git
cd paxsite
npm install --include=dev

# Local database (Postgres on port 5434, plus a "shadow" database for migrations)
docker run -d --name pax-db -p 5434:5432 -e POSTGRES_USER=pax -e POSTGRES_PASSWORD=pax_local_dev -e POSTGRES_DB=paxromana postgres:16
docker exec pax-db psql -U pax -c "CREATE DATABASE paxromana_shadow"

# Settings: create .env.local (see section 9), with
#   DATABASE_URL=postgresql://pax:pax_local_dev@localhost:5434/paxromana
#   DIRECT_URL=postgresql://pax:pax_local_dev@localhost:5434/paxromana

npx dotenv -e .env.local -- npx prisma migrate deploy   # create the tables
npx dotenv -e .env.local -- node prisma/seed.js         # first admin (prints a one-time password)
npm run dev                                             # http://localhost:3000
```

**Watch out:** if your shell sets `NODE_ENV=production`, npm silently skips the development packages (Tailwind and others), and the dev server fails with "Cannot find module 'tailwindcss'". Always use `npm install --include=dev`, or remove `NODE_ENV` from your shell profile.

Useful scripts:

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (runs `npm run icons` first) |
| `npm run migrate` | Create and apply a new migration after editing `prisma/schema.prisma` (development) |
| `npm run check:content` | Checks every editable-content definition matches its preview (run after editing content definitions) |
| `npm run check:rls` | Checks every database table is closed to Supabase's public API (see section 13) |
| `npm run icons` | Rebuilds the icon font (see section 15) |

To try emails without sending them, add `MAIL_DRY_RUN=1` to `.env.local`. Emails are then printed and written to `.next/mail-dry-run.log` instead (development only).

## 9. Settings (environment variables)

Set these in `.env.local` locally, and in **Vercel → Project → Settings → Environment Variables** for the live site. **Never commit them to git.**

| Variable | Needed | What it is |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection used by the site. On Supabase, the **pooled** connection string (port 6543) ending in `?pgbouncer=true&connection_limit=5&pool_timeout=20`. With `connection_limit=1` the dashboard's parallel queries queue up and time out (error P2024) |
| `DIRECT_URL` | Yes | Direct (not pooled) connection, used by migrations |
| `NEXTAUTH_SECRET` | Yes | Signs sign-in sessions. Long and random (`openssl rand -base64 32`). Changing it signs everyone out |
| `NEXTAUTH_URL` | Yes | The site's address, e.g. `https://paxromanagctu.com` |
| `NEXT_PUBLIC_SITE_URL` | Yes | Same address; used in emails, the sitemap and search-engine data |
| `PAYSTACK_SECRET_KEY` | Yes | Paystack secret key (`sk_test_…` for testing, `sk_live_…` live). Also verifies the webhook |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Yes | Paystack public key (`pk_…`), matching the secret key's mode |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Yes | Cloudinary account |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_ENCRYPTION`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Yes | SMTP server for outgoing email |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Yes | Who emails come from |
| `CONTACT_INBOX_EMAIL` | No | Where contact-form messages are emailed (defaults to `MAIL_FROM_ADDRESS`) |
| `ARKESEL_API_KEY`, `ARKESEL_SENDER_ID` | For SMS | Arkesel account and approved sender ID |
| `ARKESEL_LOW_BALANCE_THRESHOLD` | No | SMS credits left that trigger a warning (default 100). One text to one member uses one credit |
| `NEXT_PUBLIC_PAYSTACK_FEE_PERCENT` | No | Paystack's fee added to online payments, in percent (default `1.95`). `0` = the society absorbs the fee |
| `CRON_SECRET` | Yes | Protects the daily job. **At least 16 characters**, or the job refuses every call |
| `TWO_FACTOR_KEY` | Yes | Encrypts two-step sign-in secrets. **At least 32 characters. Never change it** once admins use two-step sign-in, or they all have to set it up again |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | No | Only for `prisma/seed.js` (first admin) |
| `MAIL_DRY_RUN` | No | `1` = don't send emails (development only) |

**In Paystack's dashboard** (Settings → API Keys & Webhooks), set the **webhook URL** to `https://<your-domain>/api/payments/webhook`. Use the test URL with test keys and the live URL with live keys.

## 10. How the code is organised

```
app/
  (site)/            public pages (share the navbar and footer in (site)/layout.jsx)
  portal/admin/      admin portal pages
  portal/student/    student portal pages
  login, register, forgot-password, reset-password, admin-invite/   sign-in pages
  preview/[page]/    previews used by Content Management
  api/               server endpoints
    admin/           admin-only endpoints (each checks the admin role first)
    auth/            NextAuth, registration, password reset
    payments/        verify (browser) and webhook (Paystack)
    receipts/[id]/   PDF receipt (owner or admin)
    cron/daily/      the daily job
    cron/send-scheduled/  sends scheduled announcements (every 15 minutes)
  l/[code]/          short links used in SMS (redirect + tap count)
  opengraph-image.jsx  the picture shown when the site is shared
  not-found.jsx, error.jsx, global-error.jsx
components/
  content-views/     the page markup for every editable page (also used for previews)
  content/           Content Management editor parts
  gallery-admin/     gallery editor
lib/                 server logic (see section 12); files say at the top what they do
prisma/
  schema.prisma      the data model
  migrations/        every database change, in order
  seed.js            creates the first admin
scripts/             check-content, check-rls, icons
docs/                this document, USER_GUIDE.md, UPGRADE_PLAN.md, TEST_REPORT.md
.github/workflows/   checks.yml (on every push) and db-backup.yml (weekly backup)
middleware.js        portal redirects, closed-session handling, cross-site write blocking
next.config.mjs      security headers and the content security policy
vercel.json          the daily job (07:00 UTC), the 15-minute scheduled-send job, and the region (dub1, Dublin: next to the Supabase database in Ireland)
```

## 11. The data

The main tables in `prisma/schema.prisma`:

| Model | What it holds |
|---|---|
| `User` | Members and admins: role (`STUDENT`/`ADMIN`), status (`PENDING`/`APPROVED`/`REJECTED`/`ALUMNI`), enrollment and membership dates, password hash, two-step sign-in fields |
| `DuesRate` | A dues period: name, amount per month, first and last month (`endsOn`; empty on rates set before periods existed, which run until the next period). History kept |
| `Payment` | Every dues payment and donation (online or recorded by an admin). References starting `MANUAL-` were recorded by hand; `-GIFT` marks the gift part of a dues payment |
| `Patron` | Donors, and whether they're shown publicly |
| `FinanceEntry` | Offerings, other income and spending recorded by hand. Never deleted, only voided |
| `Announcement`, `MessageLog`, `NewsletterSubscriber` | Announcements and what was sent to whom |
| `ScheduledSend` | A send waiting for its time: channel, groups (`emailTo`/`smsTo`), people outside the platform (`extra`), status and result |
| `Passkey`, `WebAuthnChallenge` | Admins' passkeys (public key only, never a secret) and the one-time challenges used to add one or sign in (5 minutes, deleted when used) |
| `AnnouncementLink` | Up to 3 links per announcement, each with a label, a short-link `code` and a tap count |
| `SiteContent` | Every edited piece of website text (unedited text uses the defaults in `lib/content/definitions/`) |
| `Executive`, `SocietyPerson`, `HistoryEntry`, `Gallery*` | The content collections |
| `ContactMessage` | Contact-form messages |
| `AuditLog` | The Activity Log |
| `VerificationToken`, `AdminInvite` | Password-reset links and admin invitations (stored hashed) |
| `RateLimit` | Counters that slow down repeated sign-in and form attempts |

**Changing the data model:** edit `schema.prisma`, run `npm run migrate`, commit the new folder in `prisma/migrations/`. On Supabase, new tables also need row-level security (section 13).

## 12. How the main features work

**Editable content.**
- **Definitions:** each editable page has a definition in `lib/content/definitions/<slug>.js`, listing its fields, defaults and hints. It's registered in `definitions/index.js`.
- **Markup:** each page also has a view in `components/content-views/` that renders it, registered in `content-views/index.js`.
- **Reading text:** pages read their text with `getPageContent(slug)`. Edits are stored in `SiteContent`.
- **Checking:** `npm run check:content` makes sure the two sides agree.

To make new text editable, add a field to the definition and use `c["<key>"]` in the view.

**Dues** (`lib/dues.js`).
- **The ledger:** `computeLedger()` adds up the period's amount for every billable month inside a period (holiday months cost nothing), minus everything the member paid, and works out how far ahead they're paid (skipping holidays).
- **Periods:** `lib/duesPeriodInput.js` checks a period (no overlaps; a started period's amount and first month are fixed).
- **Paystack fee:** `lib/fees.js`. The browser charges `amount / (1 − rate)` and sends the amount before the fee as `metadata.base`; the server credits `base` only if what was paid covers it plus the fee, otherwise the whole charge.
- **Recording payments:** `recordDuesPayment()` splits an overpayment into dues and a gift when the member chooses "gift".

**Payments** (`lib/payments.js`).
- **Two paths:** both the browser confirmation (`/api/payments/verify`) and Paystack's **webhook** (`/api/payments/webhook`) call `recordPaystackPayment()`. That means a payment is recorded even if the payer closes the tab.
- **Verification:** every payment is re-checked with Paystack's API.
- **Duplicates:** references are unique, so a payment can never be counted twice.

**Emails** (`lib/email.js`, `lib/emailTemplates.js`).
- **System emails:** every automatic email is `sendSystemEmail(kind, to, vars)`, using the text from Content → Emails. It never throws, so a mail problem doesn't break the action that sent it.
- **Email designs:** `EMAIL_DESIGNS` and `announcementEmail()` in `lib/emailTemplates.js`; the choice is stored on `Announcement.emailDesign`. To add a design, add an entry to `EMAIL_DESIGNS`, a renderer to `DESIGNS`, and a thumbnail to `DesignThumb` in the Announcements admin page. Automatic emails (Content → Emails) use the Classic look.
- **Bulk email:** announcements use `sendBulkEmail`. Subscribers who aren't members get a signed unsubscribe link (`lib/unsubscribe.js`).

**Scheduled announcements** (`/api/cron/send-scheduled`, every 15 minutes, a `schedules` entry in `vercel.json`, protected by `CRON_SECRET`): sends the scheduled emails and SMS that are due (`lib/announcementSend.js`). Each one is claimed before sending, so it can't go out twice. On Vercel's Hobby plan a run can be up to 15 minutes late, so a scheduled send goes out within about 30 minutes of its time; the daily job also runs it as a backup.

**The daily job** (`/api/cron/daily`, 07:00 UTC): it closes memberships that have ended, sends dues reminders and goodbyes (`lib/membership.js`), warns if the SMS balance is low, removes old activity log entries by the fixed rules in `lib/auditRetention.js` (the only place entries are ever deleted), and clears old rate-limit counters. Its database use also keeps Supabase's free tier awake.

**Reports and receipts.**
- **Builder:** `lib/pdf.js` is a small PDF builder (letterhead, tables, page numbers).
- **Reports:** Finance (`/api/admin/finance?format=pdf`), the Activity Log (`/api/admin/audit-log?format=pdf`) and Dues (`/api/admin/dues/export?format=pdf`).
- **Receipts:** `lib/receiptPdf.js`. Their wording is under Content → Member Messages → Payment receipt.

**Activity Log.**
- **Writing entries:** `logActivity(action, description, actorId)` in `lib/activity.js`.
- **Labels:** every action needs an entry in `lib/auditActions.js` (its area, label and icon).

### Speed and motion

- **Caching:** dues periods, membership rules (`lib/dues.js`, tag `dues`) and page text (`lib/content/getPageContent.js`, tag `content:<page>`) are cached for up to an hour and cleared the moment an admin saves. If you add another place that writes them, call `clearDuesCache()` or `revalidateTag(contentTag(page))` after the write.
- **Indexes:** the columns the app filters, sorts and searches by are indexed (migration `20261208230000_query_indexes`). The Activity Log and newsletter "contains" searches use trigram indexes (`pg_trgm`).
- **Optimistic screens:** deletes, approvals, read/unread, reordering and captions change the screen at once and undo themselves if the server refuses. Money, passwords, two-step sign-in, invites and sending messages always wait for the server.
- **Images:** below-the-fold images use `loading="lazy"`; the first big image on a page uses `fetchPriority="high"`; videos use `preload="metadata"`.
- **Motion** (`components/MotionEffects.jsx`, "Motion" in `app/globals.css`): sections rise in as you scroll (add `data-reveal` to animate something that isn't a `<section>`), lazy photos fade in, portal pages and dialogs (class `dialog-backdrop`) fade in, and list items fade out when removed (`leave()` in `lib/leave.js`, with `data-leave` on the item). All of it is off when the device asks for reduced motion.

## 13. Security

What's in place, and the reasoning, so nobody removes it by accident:

- **Passwords:**
  - Stored as bcrypt hashes.
  - At least 8 characters; common passwords and the user's own name or email are refused (`lib/passwords.js`).
  - Changing a password signs out the account's other devices.
- **Sign-in:**
  - The same message for an unknown email and a wrong password.
  - Limited to 5 attempts per account and 30 per network every 15 minutes (`lib/rateLimit.js`, stored in the database so it works across servers).
  - Admin sign-ins and failures are logged.
- **Two-step sign-in for admins** (`lib/twoFactor.js`):
  - Standard authenticator-app codes (TOTP).
  - Optional passkeys on top (`lib/passkeys.js`, `@simplewebauthn`): tied to the site's domain (`passkeyConfig()` takes it from `NEXT_PUBLIC_SITE_URL`), checked after the password, each challenge works once, so a captured answer can't be replayed. Adding one needs the password; adding or removing one is logged and emailed.
  - The secret is stored encrypted with `TWO_FACTOR_KEY`.
  - A code can't be reused, and recovery codes are stored hashed.
- **Sessions:**
  - Admin sessions are re-checked against the database on every request, so removing someone's admin access takes effect immediately.
  - Students are re-checked every 10 minutes.
- **Links in emails:** password-reset links (60 minutes) and admin invitations (7 days) work once and are stored only as hashes.
- **Payments:**
  - The Paystack webhook signature is checked (HMAC-SHA512).
  - Every payment is re-verified with Paystack, and currency and duplicates are checked.
- **Requests:**
  - Requests that change data must come from the site itself (`middleware.js`).
  - The scheduled job requires `CRON_SECRET`.
- **Uploads** (`lib/uploadCheck.js`):
  - Each file's real type is checked from its contents.
  - Only photos (and videos in the gallery) are accepted; SVG and HTML are refused.
  - Photos of any size can be chosen: the browser shrinks them to at most 2,400 px and about 1–2 MB before uploading (`lib/shrinkImage.js`), which also removes hidden photo details such as GPS location. The hosting accepts at most 4.5 MB per upload, so this is what makes large photos work.
  - iPhone HEIC photos are converted to JPEG in every browser. Safari reads them directly; elsewhere a HEIC decoder (`heic-to`, LGPL-3.0, about 3 MB) downloads the first time one is chosen. It uses the `heic-to/csp` build, which runs under the site's security policy (no `eval`, worker from `blob:`).
  - Videos can't be shrunk in the browser, so they must be under 4 MB.
  - Anything still over 4 MB, or an upload that's cut short, gets a clear "too large" message (`readUploadForm`).
- **Headers** (`next.config.mjs`):
  - A content security policy (which sites pages may load from: the site itself, Paystack, Cloudinary and Google Fonts).
  - HSTS, nosniff, frame protection and a strict referrer policy.
  - The portal is never cached or indexed.
- **Database:**
  - Every table has **row-level security** on, and Supabase's public API roles have no access (migration `lock_down_data_api`). Prisma connects as the owner, so the site is unaffected.
  - **When you add a table, add the same to its migration** and run `npm run check:rls`.
- **Exports:** CSV exports neutralise spreadsheet formulas; receipts are only given to their owner (or admins).
- **Automation:**
  - Dependabot opens weekly update PRs.
  - GitHub Actions (`.github/workflows/checks.yml`) runs `npm audit`, the content check and a secrets scan (gitleaks).
  - `db-backup.yml` makes the weekly encrypted backup.

**Before launch, and every year:**
- Rotate the secrets: `NEXTAUTH_SECRET`, SMTP, Paystack and Cloudinary.
- Make sure SPF, DKIM and DMARC are set for the sending domain.
- Check the weekly backups are green on GitHub's Actions tab, and test a restore on a local database (section 14).

## 14. Deploying

Vercel deploys the `main` branch automatically. Every pull request gets a **preview** deployment; test there first, with Paystack **test** keys.

**Database changes** must be applied to Supabase before (or as) the new code goes live:

```bash
# with DIRECT_URL / DATABASE_URL pointing at Supabase (e.g. a .env.production.local you never commit)
npx dotenv -e .env.production.local -- npx prisma migrate deploy
npx dotenv -e .env.production.local -- node scripts/check-rls.mjs
```

`migrate deploy` applies only the migrations Supabase doesn't have yet. **Take a backup first:** GitHub → Actions → Database backup → Run workflow.

**Rolling back:** in Vercel → Deployments, promote the previous deployment. Migrations don't roll back automatically, so write a new migration that undoes the change if needed.

### Backups

Supabase's free plan keeps no backups you can download, so GitHub makes one every Sunday (`.github/workflows/db-backup.yml`). Each one is locked with a password and kept for 90 days.

**Setting it up (once):** in GitHub, open the repository's Settings → Secrets and variables → Actions and add:
- `BACKUP_DATABASE_URL`: Supabase → Connect → "Session pooler" connection string (port 5432). Not the "Direct connection", which GitHub can't reach.
- `BACKUP_PASSPHRASE`: a long password. Store it in the society's password manager too: **without it no backup can be opened**, and whoever takes over needs it.

Then open the Actions tab → "Database backup" → **Run workflow** to make the first one and check it succeeds.

**Checking it works:** the Actions tab shows a green tick each Sunday. A red cross means no backup that week (usually a changed database password: update the secret).

**Restoring:**
1. Actions → the latest green "Database backup" run → download the artifact and unzip it.
2. Unlock it: `gpg --decrypt paxromana-DATE.dump.gpg > paxromana.dump` (it asks for the passphrase).
3. Try it on your local database first to check it's the copy you want:
   `docker run --rm --network host -v "$PWD:/out" postgres:17 pg_restore --clean --if-exists --no-owner --no-privileges -d postgresql://pax:pax_local_dev@localhost:5434/paxromana /out/paxromana.dump`
4. To put it back on Supabase, run the same command with the Session pooler connection string in place of the local one. This **replaces** everything in the live database with the backup, so anything added since that Sunday is lost: be sure first.

## 15. Common tasks

**Add a new icon.** Icons are Material Symbols, used as `<span className="material-symbols-outlined">icon_name</span>`. The site serves its own font file (`app/fonts/material-symbols.woff2`) containing only the icons it uses. After adding a new one, run `npm run icons` on your computer (it downloads a new font file) and **commit `app/fonts/material-symbols.woff2` and `lib/iconFont.js`**, or the icon shows as text such as "account_balance". Builds re-check the list but never need the internet when nothing changed.

**Photo sizes.** Public pages ask Cloudinary for photos at the width they're shown (`sizedUrl` / `sizedSrcSet` in `lib/content/images.js`), never the camera original. Use them for any new public image.

**Make some text editable.** See "Editable content" in section 12. Then run `npm run check:content`.

**Add an automatic email.** Add a kind to `EMAIL_KINDS` and an `email(...)` group in `lib/content/definitions/emails.js`, then call `sendSystemEmail("<kind>", to, vars)`. New placeholder names also go in `fillPlaceholders` in `lib/emailTemplates.js`.

**Log a new kind of activity.** Add it to `AUDIT_ACTIONS` in `lib/auditActions.js`, then call `logActivity(...)`.

**Create the first admin on a fresh database.** Run `node prisma/seed.js` (with the settings loaded). Without `SEED_ADMIN_PASSWORD` it prints a one-time password; change it at once from Admins & Password.

**Search engines (SEO).** Each public page sets its title and description in Content Management (the "Search result" fields) and calls `pageMeta(path, title, description)` from `lib/seo.js`. That adds the canonical address (so Google treats `paxsite-delta.vercel.app` and the real domain as one site) and the WhatsApp/Facebook preview. **A new public page** needs `pageMeta(...)` and a line in `app/sitemap.js`; a private page needs `robots: { index: false }`. `components/OrganizationSchema.jsx` tells Google the society's name, logo, email and its social links (Contact page and footer). Google Search Console is verified by a DNS TXT record at Hostinger; check it now and then for errors (Pages report). After a big change, use **URL inspection → Request indexing**. `app/llms.txt/route.js` serves `/llms.txt`, a plain-text summary of the society and its pages for AI assistants (ChatGPT, Copilot, Claude…). It reads the same page descriptions, contact details and social links from Content Management and refreshes hourly; **a new public page** should get a line there too.

**Someone is locked out.**
- **Forgotten password:** they use `/forgot-password`.
- **Admin who lost their phone and recovery codes:** another admin resets their two-step sign-in.
- **Too many attempts:** the pause lifts after 15 minutes.

## 16. Troubleshooting

| Problem | Likely cause |
|---|---|
| Dev server: "Cannot find module 'tailwindcss'" | Development packages skipped: `npm install --include=dev` |
| "Too many attempts" for many students at once | Sign-in counts only *failed* attempts per network (100 per 15 min) and 5 per account; see `docs/LOAD_TEST_REPORT.md`. Rate-limit counters are in the `rate_limits` table and clear themselves. |
| Icon names show as words | Run `npm run icons`, then commit `app/fonts/material-symbols.woff2` and `lib/iconFont.js` |
| Emails don't arrive | SMTP settings; check the Vercel function logs for `[mail]` errors |
| Payments succeed on Paystack but don't appear | Webhook URL not set in Paystack, or keys in the wrong mode (test or live) |
| Daily job doesn't run (no reminders) | `CRON_SECRET` missing or shorter than 16 characters |
| Site down, database errors | Supabase project paused (free tier) or out of quota |
| Vercel build fails with "An error occurred in `next/font`" | Shouldn't happen any more: the fonts (Inter, Playfair Display) are stored in `app/fonts` and loaded with `next/font/local`, so builds don't download them from Google. Don't switch back to `next/font/google`. To add a weight, copy its `.woff2` from the Fontsource package into `app/fonts` and list it in `app/layout.jsx` |
| Admins can't set up two-step sign-in | `TWO_FACTOR_KEY` missing on Vercel |
| "Passkeys only work on …" / no passkey button | The site was opened at the `vercel.app` address; use `www.paxromanagctu.com`. Typing the code works everywhere |
| "Something went wrong" pages | Vercel → Deployments → Functions logs show the error |
| Dashboard SMS credits show "–" | Arkesel didn't answer within 8 seconds, or `ARKESEL_API_KEY` is missing ("SMS isn't set up"). The last good count is kept for 2 minutes |
| Scheduled announcements never go out | Check the `send-scheduled-announcements` schedule in Vercel → Schedules, and `CRON_SECRET` |
| Weekly backup has a red cross | The `BACKUP_DATABASE_URL` or `BACKUP_PASSPHRASE` secret is missing, or the database password changed |
| A change in Dues or page text doesn't show in the portal | It's cached until an admin saves; if the change was made directly in the database, it shows within an hour (section 12, Speed and motion) |

## 17. Current state and what's left

**Built, tested and pushed** (8 December 2026): everything in Part 1, including:
- dues per semester (pay ahead or gift; the Paystack fee is passed on) and the Paystack webhook
- announcements by email and SMS: scheduling, recipient chips, people outside the platform, short links with tap counts, and email designs
- the dashboard, editable emails, the Activity Log, Finance with PDF reports, and receipts
- admin invites, two-step sign-in, and the security hardening in section 13
- the speed and motion work in section 12, and weekly backups

All 24 migrations are applied on Supabase.

**Still to check on the live site:**
1. The dashboard shows SMS credits, and **Vercel → Schedules** lists `send-scheduled-announcements`.
2. A test SMS with a link: the short link opens the right page on a phone.
3. A full **Paystack test-mode** payment, including the webhook: dues, an overpayment as pay-ahead and as a gift, and a donation.
4. The first backup: Actions → Database backup → Run workflow, then a green tick.
5. Rotate the secrets, especially the **Arkesel API key**; set up email DNS (SPF, DKIM, DMARC).
6. Create the real admin accounts by invitation, turn on two-step sign-in, and remove the seed admin if it's no longer needed.

**Later improvements:**
- **Automated tests in the repository:** features were tested with scripts that weren't kept in the repo. Adding tests to `checks.yml` would catch breakages before members see them.
- **Vercel Speed Insights and Analytics** (free) to measure real visitors before optimising further.
- **Events:** a date and place on event announcements, "Add to calendar", and an automatic reminder the day before.
- Reply to Contact messages from the portal; export members to CSV.
- The **Next.js 16 and Prisma 7** upgrades. They close the remaining build-time advisories; the plan and test checklist are in `docs/UPGRADE_PLAN.md`.
- Make the Finance and admin-portal text editable in Content Management.
- A stricter content security policy using nonces. It would make every page render per visit, so it trades speed for security.
- Photo receipts attached to spending records.

---

*Pax Romana GCTU · Liberation For Peace. The 2026 batch's gift to the society.*
Paxromanagctu@2026
paxromanagctu@2026@batch2026