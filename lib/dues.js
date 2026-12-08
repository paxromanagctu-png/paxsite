// Server-only: dues periods (semesters), member balances and the membership rules admins set on the Dues page.
import { unstable_cache, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

// Rates and membership rules change a few times a year but are read on every
// member page, so they are cached until an admin saves a change (which clears
// the cache via revalidateTag) or for an hour at most.
export const DUES_TAG = "dues";
export const clearDuesCache = () => revalidateTag(DUES_TAG);
import { tierForAmount } from "@/lib/paystack";

export const DEFAULT_SETTINGS = { membershipMonths: 51, reminderDays: [60, 14] }; // 51 months = 4 years 3 months
const SETTING_KEYS = { membershipMonths: "_settings.membershipMonths", reminderDays: "_settings.reminderDays" };

const settingRows = unstable_cache(
  () => prisma.siteContent.findMany({ where: { key: { in: Object.values(SETTING_KEYS) } }, select: { key: true, value: true } }),
  ["dues-settings"],
  { tags: [DUES_TAG], revalidate: 3600 },
);

export async function getSettings() {
  const rows = await settingRows().catch(() => []);
  const get = (k) => rows.find((r) => r.key === SETTING_KEYS[k])?.value;
  const months = Number(get("membershipMonths"));
  const days = (get("reminderDays") || "")
    .split(",")
    .map((d) => Number(d.trim()))
    .filter((d) => Number.isInteger(d) && d > 0);
  return {
    membershipMonths: Number.isInteger(months) && months > 0 ? months : DEFAULT_SETTINGS.membershipMonths,
    reminderDays: days.length ? days.sort((a, b) => b - a) : DEFAULT_SETTINGS.reminderDays,
  };
}

export async function saveSettings({ membershipMonths, reminderDays }, updatedBy) {
  const values = { membershipMonths: String(membershipMonths), reminderDays: reminderDays.join(", ") };
  await prisma.$transaction(
    Object.entries(values).map(([k, value]) =>
      prisma.siteContent.upsert({ where: { key: SETTING_KEYS[k] }, create: { key: SETTING_KEYS[k], value, updatedBy }, update: { value, updatedBy } }),
    ),
  );
  clearDuesCache();
}

/** Membership ends `months` after the first day of the enrollment month. */
export function membershipEnd(enrolledAt, months) {
  const d = new Date(enrolledAt);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
}

// ---- Monthly dues ledger -------------------------------------------------
// Months are handled as the UTC first day of the month.

export function monthStart(d) {
  const x = new Date(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1));
}

export function addMonths(d, n) {
  const x = new Date(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, 1));
}

export function monthLabel(d) {
  return new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

// ---- Dues periods ---------------------------------------------------------
// A period (a semester, or a whole year) charges its amount every month from its first
// month to its last. Holidays between periods are not charged. A period with no last
// month runs on until the next period starts (how dues were set before periods existed).

const rateRows = unstable_cache(
  async () =>
    (await prisma.duesRate.findMany({ orderBy: { startsOn: "asc" } })).map((r) => ({
      id: r.id, name: r.name, amount: Number(r.amount), startsOn: r.startsOn.toISOString(), endsOn: r.endsOn?.toISOString() ?? null,
    })),
  ["dues-rates"],
  { tags: [DUES_TAG], revalidate: 3600 },
);

export async function getRates() {
  // The cache stores JSON, so dates come back as text: turn them into dates again.
  return (await rateRows()).map((r) => ({ ...r, startsOn: new Date(r.startsOn), endsOn: r.endsOn ? new Date(r.endsOn) : null }));
}

/** The period that month `month` falls in, or null (a holiday, or before dues began). */
export function periodFor(rates, month) {
  let found = null;
  for (const r of rates) {
    if (r.startsOn > month) break;
    found = r.endsOn && month > r.endsOn ? null : r;
  }
  return found;
}

function rateFor(rates, month) {
  return periodFor(rates, month)?.amount || 0;
}

/** The month after which no period charges anything, or null when the last period is open-ended. */
function lastChargedMonth(rates) {
  const last = rates[rates.length - 1];
  return last && last.endsOn ? last.endsOn : null;
}

/** Period name for people: its name, or its months. */
export function periodLabel(r) {
  if (!r) return "";
  const months = r.endsOn ? `${monthLabel(r.startsOn)} – ${monthLabel(r.endsOn)}` : `from ${monthLabel(r.startsOn)}`;
  return r.name ? `${r.name} (${months})` : months;
}

/**
 * What a member owes. `member`: { duesFrom, membershipEndsAt, membershipEndedAt }.
 * Returns { owed, paid, balance (positive = owes, negative = paid ahead),
 *           rate (this month's), monthsBilled, paidThrough (Date | null), monthsBehind }.
 */
export function computeLedger(member, rates, paid, now = new Date()) {
  const result = { owed: 0, paid, balance: -paid, rate: 0, monthsBilled: 0, paidThrough: null, monthsBehind: 0 };
  if (!rates.length) return result;

  const thisMonth = monthStart(now);
  result.rate = rateFor(rates, thisMonth);
  const start = monthStart(member.duesFrom && member.duesFrom > rates[0].startsOn ? member.duesFrom : rates[0].startsOn);
  const endAt = member.membershipEndedAt || member.membershipEndsAt;
  // The month their membership ends in is not billed when it ends on the 1st.
  const lastBillable = endAt ? monthStart(new Date(new Date(endAt).getTime() - 1)) : null;
  const last = lastBillable && lastBillable < thisMonth ? lastBillable : thisMonth;

  for (let m = start; m <= last; m = addMonths(m, 1)) {
    const r = rateFor(rates, m);
    if (!r) continue; // a holiday month
    result.owed += r;
    result.monthsBilled++;
  }
  result.owed = Math.round(result.owed * 100) / 100;
  result.balance = Math.round((result.owed - paid) * 100) / 100;

  if (result.balance <= 0) {
    // Walk forward through the coming charged months to see how far ahead the credit
    // reaches. Holiday months cost nothing and are stepped over.
    let credit = -result.balance;
    let through = addMonths(last, 0);
    const end = lastChargedMonth(rates);
    for (let m = addMonths(last, 1), i = 0; i < 120; m = addMonths(m, 1), i++) {
      if (lastBillable && m > lastBillable) break;
      if (end && m > end) break;
      const r = rateFor(rates, m);
      if (!r) continue;
      if (credit + 0.001 < r) break;
      credit -= r;
      through = m;
    }
    result.paidThrough = result.monthsBilled || through > last ? through : null;
  } else {
    // How many of the most recent charged months the balance covers.
    let left = result.balance;
    for (let m = last; m >= start && left > 0.001; m = addMonths(m, -1)) {
      const r = rateFor(rates, m);
      if (!r) continue;
      left -= r;
      result.monthsBehind++;
    }
  }
  return result;
}

/** Sum of a member's successful dues payments (GHS). */
export async function duesPaidBy(userIds) {
  const rows = await prisma.payment.groupBy({
    by: ["userId"],
    where: { userId: { in: userIds }, paymentType: "DUES", status: "SUCCESS" },
    _sum: { amount: true },
  });
  return Object.fromEntries(rows.map((r) => [r.userId, Number(r._sum.amount || 0)]));
}

/** Ledger for one member. */
export async function ledgerFor(userId, now = new Date()) {
  const [user, rates, paid] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { duesFrom: true, membershipEndsAt: true, membershipEndedAt: true } }),
    getRates(),
    duesPaidBy([userId]),
  ]);
  return computeLedger(user || {}, rates, paid[userId] || 0, now);
}

/** Amount a member still owes right now (GHS, never negative). */
export async function outstandingFor(userId) {
  return Math.max(0, (await ledgerFor(userId)).balance);
}

// Record a dues payment of any amount. Whatever is beyond what the member owes is,
// as they choose, either paid ahead (extra: "ahead", the default) or a gift to the
// society (extra: "gift"). A gift is kept as a separate donation, listed privately
// under Donations, so it never counts towards their dues.
export async function recordDuesPayment({ user, amount, reference, extra }) {
  const ledger = await ledgerFor(user.id);
  const owed = Math.max(0, ledger.balance);
  const gift = extra === "gift" ? Math.round(Math.max(0, amount - owed) * 100) / 100 : 0;
  const dues = Math.round((amount - gift) * 100) / 100;

  await prisma.$transaction(async (tx) => {
    if (dues > 0) {
      await tx.payment.create({ data: { userId: user.id, amount: dues, paystackReference: reference, paymentType: "DUES", status: "SUCCESS" } });
    }
    if (gift > 0) {
      const payment = await tx.payment.create({
        data: {
          userId: user.id,
          amount: gift,
          paystackReference: dues > 0 ? `${reference}-GIFT` : reference,
          paymentType: "DONATION",
          donorName: user.name,
          status: "SUCCESS",
        },
      });
      await tx.patron.create({ data: { paymentId: payment.id, displayName: user.name, tier: tierForAmount(gift), showPublicly: false } });
    }
  });
  return { dues, gift, ledger: await ledgerFor(user.id) };
}

// Every member's balance plus the figures shown on the Dues page and the dashboard.
export async function duesOverview(now = new Date()) {
  const [settings, rates, students] = await Promise.all([
    getSettings(),
    getRates(),
    prisma.user.findMany({
      where: { role: "STUDENT", status: { in: ["APPROVED", "ALUMNI"] } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        studentId: true,
        level: true,
        phone: true,
        status: true,
        enrolledAt: true,
        duesFrom: true,
        membershipEndsAt: true,
        membershipEndedAt: true,
      },
    }),
  ]);
  const paid = await duesPaidBy(students.map((s) => s.id));
  const rows = students.map((s) => ({ ...s, ledger: computeLedger(s, rates, paid[s.id] || 0, now) }));

  const thisMonth = monthStart(now);
  const collected = await prisma.payment.aggregate({
    where: { paymentType: "DUES", status: "SUCCESS", createdAt: { gte: thisMonth } },
    _sum: { amount: true },
  });
  const active = rows.filter((r) => r.status === "APPROVED");
  const stats = {
    members: active.length,
    upToDate: active.filter((r) => r.ledger.balance <= 0).length,
    owing: rows.filter((r) => r.ledger.balance > 0).length,
    outstanding: rows.reduce((sum, r) => sum + Math.max(0, r.ledger.balance), 0),
    collectedThisMonth: Number(collected._sum.amount || 0),
  };
  const current = periodFor(rates, thisMonth);
  const upcoming = rates.filter((r) => r.startsOn > thisMonth);
  const past = rates.filter((r) => r.startsOn <= thisMonth && r !== current).reverse();
  return { settings, rates, current, upcoming, past, rows, stats };
}
