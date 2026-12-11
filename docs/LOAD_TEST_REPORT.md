# Load test report — 10–11 December 2026

**Question:** can the platform handle 50 or more people using it at the same time?

**Answer:** yes. The public website on Vercel handled 50 simultaneous visitors with **0 errors in 12,653 requests**. The full platform (students and admins signed in, forms being sent) handled 50 simultaneous users with **0 errors**.

The first round found one real weakness: **sign-in from a shared network**. When 50 students signed in from the same Wi-Fi, **20 of the 50 were locked out for 15 minutes**, even though their passwords were correct. Registration and the public forms had the same problem. **All of it is fixed** (see *Fixes* below), and after the fixes all 50 got in.

## How it was tested

A script played 50 to 300 people at once. Each person moved through the site the way a real person would.

| Kind of person | What they did |
|---|---|
| Visitor | Opened public pages at random (home, announcements, about, gallery, library, daily prayers, contact, support us, history, past executives, register, Confessions). The browser loaded each page's JS/CSS once. Occasionally they joined the newsletter or sent a contact message. |
| Student | Signed in, then opened the dashboard, payments, announcements and profile, and loaded their dues balance. |
| Admin | Signed in, then opened the dashboard, approvals, finance, dues, activity log, announcements, messages and donations. |

"Real pace" means a 2–6 second pause between pages. "No pauses" means each person clicks again the moment a page arrives; 50 people like that are as busy as several hundred real people.

| Where | What was tested | Safety |
|---|---|---|
| **Live site** (www.paxromanagctu.com, Vercel + Supabase) | Public pages only | Read-only: no sign-ins, forms, emails, SMS or payments |
| **Local copy** (production build on one laptop, with a local database) | Everything, including sign-ins and forms | 50 test students, 3 test admins, 80 announcements and 400 payments were added, then deleted. Emails went to a fake mail server (1,465 caught, none sent). SMS and Paystack were switched off. |

## Results

"95% within" means 95 out of 100 requests were answered at least that fast.

### Live site (public pages)

| Test | Requests | Errors | Typical page | 95% within |
|---|---|---|---|---|
| 50 visitors, real pace, 3 min | 5,185 (29/s) | **0** | 0.10 s | 0.41 s |
| 50 busy visitors (0.3–0.8 s pauses), 1 min | 7,468 (125/s) | **0** | 0.10 s | 0.41 s |

- Response times stayed the same when the site was four times busier. Vercel serves most pages from its cache, so they barely touch the server.
- About 0.1 s of every request is the trip across the internet to Vercel.
- The slowest page was Daily Prayers (typically 0.18–0.19 s, 95% within 0.45 s). It is built fresh on every visit and fetches that day's readings from another website. This report's fix stops it fetching them on every visit.

### Local copy (whole platform, one laptop)

| Test | Requests | Errors | Typical | 95% within | Notes |
|---|---|---|---|---|---|
| **50 users, real pace, 3 min** (30 visitors, 15 students, 5 admins) | 5,310 | **0** | 0.01 s | 0.06 s | All 20 sign-ins worked. Slowest: admin dashboard, 95% within 0.19 s. |
| 50 users, no pauses, 1 min | 16,907 (282/s) | **0** | 0.07 s | 1.3 s | Laptop server at full capacity |
| 150 users, no pauses, 1 min | 16,670 (278/s) | **0** | 0.15 s | 6.6 s | Slow but nothing failed |
| 300 users, no pauses, 1 min | 17,603 (293/s) | 1,302 (7%) | 0.17 s | 28 s | Overloaded: timeouts, mostly on JS/CSS files |
| **50 students signing in from one Wi-Fi** | 50 sign-ins | **20 locked out** | | | Fixed: see problem 1 |

### After the fixes (11 Dec, same tests, local copy)

The local database was set exactly like Vercel's now (`pgbouncer=true&connection_limit=1`). The code raises that to 5 connections automatically.

| Test | Errors | 95% within | Before the fixes |
|---|---|---|---|
| 50 users, real pace, 3 min (5,339 requests) | **0** | **0.037 s** | 0.06 s |
| 50 users, no pauses, 1 min | **0** | **0.95 s** | 1.3 s |
| Most requests per second one server copy handled | | **356/s** | 282/s (+26%) |
| 50 students sign in at once from one Wi-Fi | **50/50 signed in** | | 30/50 |
| 50 freshers register at once from one Wi-Fi | **50/50 accepted** | | 10 per hour allowed |
| 5 wrong passwords on one account | locked 15 min ✔ | | unchanged |
| 100 wrong guesses from one network | network paused ✔ | | |

- **The laptop's limit:** a single server process handled about 280 requests a second before slowing down. That's roughly **500–1,000 real people at once**.
- **On Vercel it's different:** Vercel starts more copies of the server as traffic grows, and serves JS/CSS from its global cache. So most of the failures in the 300-user test would not happen there.
- **Memory:** stayed under 720 MB. The database showed no errors at any point.

## Problems found

### 1. Shared networks got locked out of sign-in (fixed)

**What happens:** sign-in allows **30 attempts per network address per 15 minutes**, and **successful sign-ins count toward it** (`lib/authOptions.js`, `MAX_PER_IP = 30`). Many students share one public address: the campus Wi-Fi, and mobile networks like MTN that put many phones behind one address. After 30 sign-ins from one place, everyone else there sees *"Too many attempts. Please wait 15 minutes"*.

**When it would bite:** at a meeting, retreat or orientation where many members sign in at once, such as when dues are announced.

**The fix** (`lib/authOptions.js`, `lib/rateLimit.js`):
- Only *failed* sign-ins now count per network, up to 100 per 15 minutes. A successful sign-in never uses up the network's allowance.
- The per-account limit is unchanged: 5 wrong passwords and that account waits 15 minutes. That limit is what actually stops password guessing.
- A network that reaches 100 failures is paused and recorded in the Activity Log.

**The same problem in the public forms.** These were also limited per network, so they were raised to fit a campus sharing one address:

| Form | Before (per network per hour) | Now |
|---|---|---|
| Registration | 10 | 100 |
| Contact message | 5 | 20 |
| Newsletter sign-up | 10 | 30 |
| Share a history story | 5 | 20 |
| Forgot password (per network; per email stays 3) | 10 | 30 |
| Using a reset link | 20 | 50 |

### 2. Daily Prayers fetched the readings on every visit (fixed)

**What happened:** every visit made two calls to the readings website (`cpbjr.github.io`). If that site was slow or down, Daily Prayers was too, and 50 visitors meant 100 calls to it.

**The fix:** each day's readings are now fetched once and kept for the day (`app/(site)/library/daily-prayers/page.jsx`). A failed fetch isn't kept, so the next visitor tries again. Checked: the readings still show.

### 3. One database connection per server copy (fixed in code)

**What it was:** Vercel's `DATABASE_URL` has `connection_limit=1`. Each running copy of the server answers many requests at once, so with one connection they queue. After 10 seconds of queuing they fail ("Timed out fetching a new connection"), which becomes likely once many members are signed in.

**The fix** (`lib/prisma.js`): when the address goes through Supabase's pooler, the app now makes sure there are at least 5 connections per copy, waiting up to 20 s. A higher value set in `DATABASE_URL` is kept. Setting `&connection_limit=5&pool_timeout=20` on Vercel is now optional but still tidy.

### 4. Load balancing
There's nothing to set up. Vercel already does it:
- it starts more copies of the server as traffic rises and shares visitors between them
- it serves pages and JS/CSS from its worldwide cache (the live test answered from Paris, `cdg1`)
- it runs the server in Dublin (`dub1`, in `vercel.json`), next to the Supabase database in Ireland (`eu-west-1`), so database calls are short

The parts that could still become a bottleneck were the database connections and the per-network limits, and both are fixed above.

### 5. Not problems, but worth knowing
- **The free plans are enough for this traffic:** 12,653 live requests is a tiny part of Vercel Hobby's monthly allowance, and photos come from Cloudinary.

## Limits of this test
- Live tests came from one computer in one place. Real visitors on slower mobile data will see slower times, mostly from their connection.
- Signed-in pages and forms were only tested on the local copy, not live, to keep test data and emails out of the real database and inboxes.
- The laptop ran both the server and the test, so the local stress-test ceilings are on the low side.

## Re-running the test
All three scripts are in `scripts/`, with usage at the top of each. They need no extra packages.

1. `load-test-data.mjs create`: adds 50 test students, 3 test admins, announcements and payments to a **local** database. It refuses any other database.
2. `load-test.mjs <config.json>`: the load test. Use `"live": true` for the real site; that opens public pages only, with no forms.
3. `load-test-checks.mjs`: the shared-network sign-in and form checks. Local server only.
4. `load-test-data.mjs clean`: removes everything the tests created.

Before running against a local server, point its email at a fake mail server and blank the SMS and Paystack keys, because registrations and contact messages send real email.
