# Pax Romana GCTU

The website, student portal and admin portal of **Pax Romana GCTU** (International Movement of Catholic Students, Ghana Communication Technology University chapter). Liberation For Peace.

Built by **Frank** and given to the society as a donation from the **2026 batch**.

- **How to use it** (members and executives, step by step): [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md)
- **Everything about the platform** (what it does, how to run it each year, how to set up, deploy and maintain the code): [`docs/HANDOFF.md`](docs/HANDOFF.md)
- **Planned framework upgrades:** [`docs/UPGRADE_PLAN.md`](docs/UPGRADE_PLAN.md)

## Quick start (developers)

```bash
npm install --include=dev
# create .env.local (see docs/HANDOFF.md, section 9) and a local Postgres
npx dotenv -e .env.local -- npx prisma migrate deploy
npm run dev
```

Next.js 15 · React 19 · Prisma 6 (PostgreSQL / Supabase) · NextAuth 4 · Paystack · Tailwind CSS · Vercel
