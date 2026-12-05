import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/records";
import { financeReport, parseRange } from "@/lib/finance";
import { SOURCES } from "@/lib/financeCategories";
import { createReport, money, pdfDate, pdfResponse } from "@/lib/pdf";

const monthName = (k) => new Date(`${k}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

function periodText(params) {
  const from = params.get("from");
  const to = params.get("to");
  if (!from && !to) return "All time";
  return `${from ? pdfDate(`${from}T12:00:00Z`) : "The beginning"} to ${to ? pdfDate(`${to}T12:00:00Z`) : "today"}`;
}

async function financePdf(report, params, who) {
  const pdf = await createReport({ title: "Financial report", subtitle: `Period: ${periodText(params)}`, generatedBy: who });
  const t = report.totals;
  pdf.stats([
    ["Money in", money(t.income)],
    ["Money out", money(t.spending)],
    [t.net < 0 ? "Shortfall" : "Gained", money(Math.abs(t.net))],
  ]);

  pdf.heading("Where the money came from");
  const keys = Object.keys(SOURCES);
  pdf.table(
    [
      { label: "Source", width: 2.2 },
      { label: "Online", width: 1.3, align: "right" },
      { label: "Cash / bank", width: 1.3, align: "right" },
      { label: "Payments", width: 0.9, align: "right" },
      { label: "Total", width: 1.4, align: "right" },
      { label: "Share", width: 0.8, align: "right" },
    ],
    keys.map((k) => {
      const s = report.sources[k];
      return [SOURCES[k].label, money(s.online), money(s.cash), String(s.count), money(s.total), t.income ? `${Math.round((s.total / t.income) * 100)}%` : "-"];
    }),
    { total: ["Total income", "", "", "", money(t.income), ""] }
  );

  pdf.heading("Where it went");
  pdf.table(
    [
      { label: "Category", width: 3 },
      { label: "Amount", width: 1.4, align: "right" },
      { label: "Share", width: 0.8, align: "right" },
    ],
    report.spending.map((s) => [s.label, money(s.total), t.spending ? `${Math.round((s.total / t.spending) * 100)}%` : "-"]),
    { total: report.spending.length ? ["Total spending", money(t.spending), ""] : undefined, empty: "No spending recorded in this period." }
  );

  if (report.months.length) {
    pdf.heading("Month by month");
    const inc = (m) => keys.reduce((n, k) => n + m[k], 0);
    pdf.table(
      [
        { label: "Month", width: 1.6 },
        ...keys.map((k) => ({ label: SOURCES[k].label, width: 1.2, align: "right" })),
        { label: "Spending", width: 1.1, align: "right" },
        { label: "Net", width: 1.2, align: "right" },
      ],
      [...report.months].reverse().map((m) => [monthName(m.month), ...keys.map((k) => (m[k] ? money(m[k]) : "-")), m.spending ? money(m.spending) : "-", money(inc(m) - m.spending)])
    );
  }

  pdf.heading("Transactions");
  pdf.paragraph("Voided records are listed in grey and are not counted in any total.", { size: 8.5, gap: 4 });
  pdf.table(
    [
      { label: "Date", width: 1.1 },
      { label: "Category", width: 1.4 },
      { label: "Details", width: 2.6 },
      { label: "How", width: 1.3 },
      { label: "Amount", width: 1.2, align: "right" },
    ],
    report.transactions.map((r) => [
      pdfDate(r.date),
      r.category,
      `${r.description}${r.recordedBy ? ` (recorded by ${r.recordedBy})` : ""}${r.voidedAt ? ` - VOID: ${r.voidReason}` : ""}`,
      r.how,
      `${r.kind === "EXPENSE" ? "-" : "+"}${money(r.amount)}`,
    ]),
    { muted: (i) => Boolean(report.transactions[i].voidedAt), empty: "No transactions in this period." }
  );
  return pdf.finish();
}

// GET ?from=YYYY-MM-DD&to=YYYY-MM-DD[&format=csv]: income, spending and every transaction in the period.
export async function GET(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const params = new URL(request.url).searchParams;
  const range = parseRange(params);
  const report = await financeReport(range);

  if (params.get("format") === "csv") {
    const cell = (v) => {
      const s = String(v ?? "");
      // Text starting with = + - @ could run as a spreadsheet formula; numbers are left alone.
      const safe = /^[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const rows = [
      ["Date", "In / out", "Source", "Category", "Details", "How", "Reference", "Amount (GHS)", "Voided"],
      ...report.transactions.map((t) => [
        new Date(t.date).toISOString().slice(0, 10),
        t.kind === "INCOME" ? "Income" : "Spending",
        t.source ? SOURCES[t.source].label : "Spending",
        t.category,
        t.description,
        t.how,
        t.reference || "",
        (t.kind === "EXPENSE" ? -t.amount : t.amount).toFixed(2),
        t.voidedAt ? `Yes: ${t.voidReason || ""}` : "",
      ]),
      [],
      ["", "", "", "", "Total income", "", "", report.totals.income.toFixed(2)],
      ["", "", "", "", "Total spending", "", "", (-report.totals.spending).toFixed(2)],
      ["", "", "", "", "Net", "", "", report.totals.net.toFixed(2)],
    ];
    const name = `finance-${params.get("from") || "start"}-to-${params.get("to") || "today"}.csv`;
    return new NextResponse("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"` },
    });
  }

  if (params.get("format") === "pdf") {
    const bytes = await financePdf(report, params, session.user.name);
    return pdfResponse(bytes, `financial-report-${params.get("from") || "start"}-to-${params.get("to") || "today"}.pdf`);
  }

  return NextResponse.json(report);
}
