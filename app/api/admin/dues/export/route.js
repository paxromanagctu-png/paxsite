import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { getRates, computeLedger, duesPaidBy, monthLabel, duesOverview } from "@/lib/dues";
import { createReport, money, pdfDate, pdfResponse } from "@/lib/pdf";

// ?format=pdf: the dues standing of every member, as a printable report.
async function duesPdf(who) {
  const { rows, stats, current, settings } = await duesOverview();
  const pdf = await createReport({
    title: "Dues report",
    subtitle: `Every member's dues as of ${pdfDate(new Date())}. Dues this month: ${current ? `${money(current.amount)} (${current.name || "current period"})` : "none (holiday or not set)"}.`,
    generatedBy: who,
  });
  pdf.stats([
    ["Members", String(stats.members)],
    ["Up to date", String(stats.upToDate)],
    ["Owing", String(stats.owing)],
    ["Outstanding", money(stats.outstanding)],
  ]);
  pdf.paragraph(`Collected this month: ${money(stats.collectedThisMonth)}. Membership lasts ${settings.membershipMonths} months from enrollment.`, { size: 9 });
  const totals = rows.reduce((t, r) => ({ owed: t.owed + r.ledger.owed, paid: t.paid + r.ledger.paid, balance: t.balance + Math.max(0, r.ledger.balance) }), { owed: 0, paid: 0, balance: 0 });
  pdf.table(
    [
      { label: "Member", width: 2.2 },
      { label: "Student ID", width: 1.2 },
      { label: "Months", width: 0.8, align: "right" },
      { label: "Owed", width: 1.2, align: "right" },
      { label: "Paid", width: 1.2, align: "right" },
      { label: "Balance", width: 1.2, align: "right" },
      { label: "Paid up to", width: 1.3 },
    ],
    rows.map((r) => [
      `${r.name}${r.status === "ALUMNI" ? " (former member)" : ""}`,
      r.studentId || "-",
      String(r.ledger.monthsBilled),
      money(r.ledger.owed),
      money(r.ledger.paid),
      r.ledger.balance > 0 ? money(r.ledger.balance) : r.ledger.balance < 0 ? `${money(-r.ledger.balance)} ahead` : "Paid",
      r.ledger.paidThrough ? monthLabel(r.ledger.paidThrough) : "-",
    ]),
    { total: ["Total", "", "", money(totals.owed), money(totals.paid), money(totals.balance), ""], muted: (i) => rows[i].status === "ALUMNI", empty: "No members yet." }
  );
  return pdf.finish();
}

// Text starting with = + - @ could run as a spreadsheet formula; numbers are left alone.
const csv = (v) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

// CSV of every member's dues balance, for spreadsheets and reports.
export async function GET(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  if (new URL(request.url).searchParams.get("format") === "pdf") {
    return pdfResponse(await duesPdf(session.user.name), `dues-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  }
  const [rates, students] = await Promise.all([
    getRates(),
    prisma.user.findMany({
      where: { role: "STUDENT", status: { in: ["APPROVED", "ALUMNI"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, studentId: true, level: true, phone: true, status: true, duesFrom: true, membershipEndsAt: true, membershipEndedAt: true },
    }),
  ]);
  const paid = await duesPaidBy(students.map((s) => s.id));
  const lines = [
    ["Name", "Student ID", "Email", "Phone", "Level", "Status", "Months billed", "Owed (GHS)", "Paid (GHS)", "Balance (GHS)", "Paid up to"].map(csv).join(","),
    ...students.map((s) => {
      const l = computeLedger(s, rates, paid[s.id] || 0);
      return [s.name, s.studentId, s.email, s.phone, s.level, s.status === "ALUMNI" ? "Former member" : "Member", l.monthsBilled, l.owed, l.paid, l.balance, l.paidThrough ? monthLabel(l.paidThrough) : ""]
        .map(csv)
        .join(",");
    }),
  ];
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="dues-${stamp}.csv"` },
  });
}
