// Server-only: monthly dues, member balances and the membership rules admins set on the Dues page.
import { prisma } from "@/lib/prisma";
import { tierForAmount } from "@/lib/paystack";

export const DEFAULT_SETTINGS = { membershipMonths: 51, reminderDays: [60, 14] }; // 51 months = 4 years 3 months
const SETTING_KEYS = { membershipMonths: "_settings.membershipMonths", reminderDays: "_settings.reminderDays" };

export async function getSettings() {
  const rows = await prisma.siteContent.findMany({ where: { key: { in: Object.values(SETTING_KEYS) } } }).catch(() => []);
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

export async function getRates() {
  const rates = await prisma.duesRate.findMany({ orderBy: { startsOn: "asc" } });
  return rates.map((r) => ({ id: r.id, amount: Number(r.amount), startsOn: r.startsOn }));
}

function rateFor(rates, month) {
  let amount = 0;
  for (const r of rates) if (r.startsOn <= month) amount = r.amount;
  return amount;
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
    result.owed += rateFor(rates, m);
    result.monthsBilled++;
  }
  result.owed = Math.round(result.owed * 100) / 100;
  result.balance = Math.round((result.owed - paid) * 100) / 100;

  if (result.balance <= 0) {
    // Walk forward using each month's rate to see how far ahead the credit reaches.
    let credit = -result.balance;
    let through = addMonths(last, 0);
    for (let m = addMonths(last, 1), i = 0; i < 120; m = addMonths(m, 1), i++) {
      if (lastBillable && m > lastBillable) break;
      const r = rateFor(rates, m);
      if (!r || credit + 0.001 < r) break;
      credit -= r;
      through = m;
    }
    result.paidThrough = result.monthsBilled || through > last ? through : null;
  } else if (result.rate > 0) {
    result.monthsBehind = Math.ceil(result.balance / result.rate - 0.001);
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
  const current = [...rates].reverse().find((r) => r.startsOn <= thisMonth) || null;
  const upcoming = rates.filter((r) => r.startsOn > thisMonth);
  return { settings, rates, current, upcoming, rows, stats };
}
