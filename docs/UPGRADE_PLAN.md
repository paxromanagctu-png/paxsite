# Upgrade plan: Next.js 16, Prisma 7, next-auth

Written 5 December 2026. The site runs Next.js 15.5.29, Prisma 6.19.3, next-auth 4.24.15 and Node 22.

## Why upgrade, and how urgent it is

`npm audit` lists six advisories. **None of them can be reached through the live site:**

| Advisory | Where the code runs | Fixed by |
|---|---|---|
| PostCSS: XSS in CSS output, file read through `sourceMappingURL` (high) | Inside Next.js, while CSS is **built** | Next.js 16.5 |
| `effect`: ReDoS in a schema regex (high) | Prisma's **command-line** config loader | Prisma 7.10.1 |
| `deepmerge-ts`: stack exhaustion (high) | Prisma's **command-line** config loader | Prisma 7.10.1 |

None of these touch requests from visitors. They matter only if someone can feed a malicious CSS file or Prisma config into the build, which would mean they could already change the code. So these are **planned maintenance, not emergencies**. Do them after launch, one at a time, on a branch, with the checklist at the end.

**next-auth:** there is **no advisory** against 4.24.15, and it officially supports Next.js 16. Auth.js v5 is still in beta (5.0.0-beta.32). **Recommendation: stay on next-auth 4.** Move to v5 only once it's stable, as a separate project.

## Order

1. **Next.js 16**: fixes the PostCSS advisory; small code changes.
2. **Prisma 7**: fixes the other two; the biggest change (new client setup).
3. Keep **next-auth 4** up to date with `npm update next-auth`.

One upgrade per branch and per deploy. Never do both together: if something breaks, you need to know which one did it.

## 1. Next.js 15 → 16

Requires Node 20.9+ (we have 22). Next 16 ships its own docs in `node_modules/next/dist/docs/`; read the upgrade guide there before starting.

```bash
git switch -c upgrade/next-16
npm install next@16 --include=dev        # NODE_ENV=production is set in the shell
npx @next/codemod@latest upgrade         # preview each codemod's diff before accepting it
```

What to change in this codebase:

- **`middleware.js` → `proxy.js`.** Next 16 renames middleware to "proxy" (the exported function is named `proxy`; `config.matcher` stays). The codemod does the rename. Then re-test the cross-site request block, the portal redirects and the `/login?again=1` flow.
- **Async request APIs.** Next 16 removes the old synchronous `params`, `searchParams`, `cookies()` and `headers()`. This codebase already awaits them everywhere; confirm with `grep -rn "params\.\|searchParams\." app` that none were missed.
- **`next lint` is gone.** Nothing here depends on it. Add the ESLint CLI later if wanted.
- **Turbopack builds by default.** There's no custom webpack config, so nothing should change; still compare `next build` output size before and after.
- **Images.** Check the Cloudinary `remotePatterns` in `next.config.mjs` still apply (Next 16 changed some image defaults: cache lifetime and allowed qualities).
- **Cache APIs.** `revalidatePath` is used and is unchanged. If `revalidateTag` is ever added, it now takes a second argument.

## 2. Prisma 6 → 7

Requires Node 20.19+, 22.12+ or 24+ (we have 22.23). Target **7.10.1**, the newest stable release. Don't use the 8.0 release candidate, even though npm tags it `latest`.

```bash
git switch -c upgrade/prisma-7
npm install prisma@7.10.1 @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 pg dotenv --include=dev
```

What changes:

1. **`prisma.config.js` (new file).** The database URLs move out of `schema.prisma`, and Prisma no longer reads `.env` files by itself:

   ```js
   import "dotenv/config";
   import { defineConfig, env } from "prisma/config";
   export default defineConfig({
     schema: "prisma/schema.prisma",
     migrations: { path: "prisma/migrations", seed: "node prisma/seed.js" },
     // Migrations need a direct connection, not Supabase's pooler.
     datasource: { url: env("DIRECT_URL") },
   });
   ```

   Remove `url` and `directUrl` from the `datasource` block in `schema.prisma`. Load `.env.local` for local work, for example with `dotenv -e .env.local --` in the npm scripts, as `migrate` already does.

2. **New generator.** `prisma-client-js` becomes `prisma-client` with a required `output`:

   ```prisma
   generator client {
     provider = "prisma-client"
     output   = "../lib/generated/prisma"
   }
   ```

   Add `lib/generated/` to `.gitignore`, and add `prisma generate` to the build (`"prebuild": "prisma generate && node scripts/icons.mjs"`). `migrate dev` no longer runs `generate` or the seed for you.

3. **Driver adapter.** `lib/prisma.js` becomes:

   ```js
   import { PrismaClient } from "@/lib/generated/prisma/client";
   import { PrismaPg } from "@prisma/adapter-pg";
   const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL }); // Supabase pooled URL at runtime
   export const prisma = globalThis.prisma || new PrismaClient({ adapter });
   if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
   export default prisma;
   ```

   On Supabase's transaction pooler (port 6543), keep `?pgbouncer=true` off with the pg adapter and check that prepared statements work. If they don't, use the session pooler (5432) at runtime.

4. **Imports.** `prisma/seed.js` and `lib/prisma.js` import from `@prisma/client` today; point them at the generated client. The P2002 duplicate check in `lib/payments.js` reads `err.code`, so it keeps working unchanged.

5. **Raw SQL.** `lib/rateLimit.js` uses `$queryRaw` for its atomic upsert. Test it carefully: the pg adapter returns some column types differently, such as `bigint` and dates.

## Test checklist (run for each upgrade)

Run locally against the Docker database, then on a Vercel preview deployment with Paystack **test** keys:

- [ ] `npm run build` passes; `npm run check:content` passes
- [ ] Public pages, the 404 page and the error page load; the sitemap and robots work
- [ ] Register → approve (email arrives) → sign in → student dashboard
- [ ] Wrong password 6 times → paused; forgot password → reset link → sign in
- [ ] Change password: this device stays signed in, other devices are signed out
- [ ] Paystack dues payment, an overpayment as pay-ahead and as a gift, and a donation, all through the **webhook** (close the tab before it confirms)
- [ ] Receipt PDF, Finance PDF and CSV, Activity Log PDF and CSV, Dues PDF
- [ ] Admin invite → accept; remove admin, and they are locked out immediately
- [ ] Content Management: edit text, upload an image, preview
- [ ] Announcement email and SMS (with `MAIL_DRY_RUN=1` locally)
- [ ] `/api/cron/daily` with and without `CRON_SECRET`
- [ ] Cross-site POST is blocked; security headers are present (`curl -I`)
- [ ] `npm audit` shows the fixed advisories gone

Roll back by redeploying the previous Vercel deployment. Neither upgrade changes the database schema, so no database rollback is needed. Prisma 7 reads the same migration history.
