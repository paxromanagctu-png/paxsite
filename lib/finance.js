// Server-only: the Finance report. Income comes from two places:
//   - Payment (dues and donations, online through Paystack or entered as cash/bank)
//   - FinanceEntry (offerings, other income and spending, entered by hand)
// Voided entries are listed but never counted.
import { prisma } from "@/lib/prisma";
import { categoryLabel } from "@/lib/financeCategories";

const DAY = 86400000;
const round = (n) => Math.round(n * 100) / 100;
const isManual = (ref) => ref.startsWith("MANUAL-");
const monthKey = (d) => d.toISOString().slice(0, 7);

/** Parses ?from=YYYY-MM-DD&to=YYYY-MM-DD; either may be empty (open-ended). */
export function parseRange(params) {
  const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") && !isNaN(new Date(`${v}T00:00:00Z`)) ? new Date(`${v}T00:00:00Z`) : null);
  const from = day(params.get("from"));
  const toDay = day(params.get("to"));
  return { from, to: toDay ? new Date(toDay.getTime() + DAY - 1) : null };
}

function between(field, { from, to }) {
  if (!from && !to) return {};
  return { [field]: { ...(from && { gte: from }), ...(to && { lte: to }) } };
}

export async function financeReport(range) {
  const [payments, entries] = await Promise.all([
    prisma.payment.findMany({
      where: { status: "SUCCESS", ...between("createdAt", range) },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        amount: true,
        paymentType: true,
        paystackReference: true,
        createdAt: true,
        donorName: true,
        isAnonymous: true,
        user: { select: { name: true } },
        patron: { select: { displayName: true } },
      },
    }),
    prisma.financeEntry.findMany({
      where: between("date", range),
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      include: { recordedBy: { select: { name: true } } },
    }),
  ]);

  const sources = {
    dues: { online: 0, cash: 0, count: 0 },
    donations: { online: 0, cash: 0, count: 0 },
    offerings: { online: 0, cash: 0, count: 0 },
    other: { online: 0, cash: 0, count: 0 },
  };
  const spending = {};
  const months = {};
  const bump = (key) => (months[key] ||= { month: key, dues: 0, donations: 0, offerings: 0, other: 0, spending: 0 });

  // Every transaction, for the table and the CSV.
  const transactions = [];

  for (const p of payments) {
    const amount = Number(p.amount);
    const source = p.paymentType === "DUES" ? "dues" : "donations";
    const how = isManual(p.paystackReference) ? "cash" : "online";
    sources[source][how] += amount;
    sources[source].count += 1;
    bump(monthKey(p.createdAt))[source] += amount;
    const who = p.user?.name || (p.isAnonymous ? "Anonymous" : p.patron?.displayName || p.donorName) || "—";
    transactions.push({
      id: p.id,
      date: p.createdAt,
      kind: "INCOME",
      source,
      category: p.paymentType === "DUES" ? "Dues" : p.paystackReference.endsWith("-GIFT") ? "Gift with dues" : "Donation",
      description: who,
      how: how === "cash" ? "Cash / bank" : "Online (Paystack)",
      reference: how === "cash" ? "" : p.paystackReference,
      amount,
    });
  }

  for (const e of entries) {
    const amount = Number(e.amount);
    const row = {
      id: e.id,
      date: e.date,
      kind: e.kind,
      source: e.kind === "INCOME" ? (e.category === "OFFERING" ? "offerings" : "other") : null,
      category: categoryLabel(e.kind, e.category),
      categoryKey: e.category,
      description: e.description,
      how: "Recorded by hand",
      recordedBy: e.recordedBy?.name || null,
      voidedAt: e.voidedAt,
      voidReason: e.voidReason,
      amount,
      manual: true,
    };
    transactions.push(row);
    if (e.voidedAt) continue;
    if (e.kind === "INCOME") {
      sources[row.source].cash += amount;
      sources[row.source].count += 1;
      bump(monthKey(e.date))[row.source] += amount;
    } else {
      spending[e.category] = (spending[e.category] || 0) + amount;
      bump(monthKey(e.date)).spending += amount;
    }
  }

  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Fill in empty months so the chart has no gaps (at most the last 36 months shown).
  const keys = Object.keys(months).sort();
  const series = [];
  if (keys.length) {
    const start = range.from ? monthKey(range.from) : keys[0];
    const end = range.to ? monthKey(new Date(Math.min(range.to.getTime(), Date.now()))) : monthKey(new Date());
    for (let d = new Date(`${start}-01T00:00:00Z`); monthKey(d) <= end; d.setUTCMonth(d.getUTCMonth() + 1)) {
      const k = monthKey(d);
      series.push(months[k] || { month: k, dues: 0, donations: 0, offerings: 0, other: 0, spending: 0 });
    }
  }

  const income = Object.values(sources).reduce((n, s) => n + s.online + s.cash, 0);
  const spent = Object.values(spending).reduce((n, v) => n + v, 0);
  for (const s of Object.values(sources)) {
    s.online = round(s.online);
    s.cash = round(s.cash);
    s.total = round(s.online + s.cash);
  }

  return {
    totals: { income: round(income), spending: round(spent), net: round(income - spent) },
    sources,
    spending: Object.entries(spending)
      .map(([key, total]) => ({ key, label: categoryLabel("EXPENSE", key), total: round(total) }))
      .sort((a, b) => b.total - a.total),
    months: series.slice(-36).map((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === "number" ? round(v) : v]))),
    transactions,
  };
}
