import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { AUDIT_AREAS, actionsInArea, auditAction, actorName } from "@/lib/auditActions";
import { createReport, pdfDate, pdfResponse } from "@/lib/pdf";

const RANGE_TEXT = { "7d": "Last 7 days", "30d": "Last 30 days", "90d": "Last 3 months", "365d": "Last 12 months", all: "All time" };

const PAGE_SIZE = 25;
const DAY = 24 * 60 * 60 * 1000;

// GET ?area=&who=&range=&q=&page=&format=csv
//   area:  a key of AUDIT_AREAS, or empty for everything
//   who:   "" (anyone) | "admins" | "members" | "system" | a user id
//   range: 7d | 30d | 90d | 365d | all
//   q:     words to find in the description
function filters(params) {
  const where = {};
  const range = params.get("range") || "30d";
  const days = { "7d": 7, "30d": 30, "90d": 90, "365d": 365 }[range];
  if (days) where.timestamp = { gte: new Date(Date.now() - days * DAY) };

  const who = params.get("who") || "";
  if (who === "system") where.actorId = null;
  else if (who === "admins") where.actor = { role: "ADMIN" };
  else if (who === "members") where.actor = { role: "STUDENT" };
  else if (who) where.actorId = who;

  const q = (params.get("q") || "").trim().slice(0, 100);
  if (q) where.target = { contains: q, mode: "insensitive" };
  return where;
}

const withArea = (where, area) => (area && AUDIT_AREAS[area] ? { ...where, action: { in: actionsInArea(area) } } : where);

export async function GET(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const params = new URL(request.url).searchParams;
  const area = params.get("area") || "";
  const base = filters(params);
  const where = withArea(base, area);

  if (params.get("format") === "pdf") {
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      take: 3000,
      include: { actor: { select: { name: true, role: true } } },
    });
    const who = params.get("who") || "";
    let whoText = { "": "Anyone", admins: "Executives", members: "Members", system: "Automatic" }[who];
    if (whoText === undefined) whoText = (await prisma.user.findUnique({ where: { id: who }, select: { name: true } }))?.name || "One person";
    const filtersText = [
      `Period: ${RANGE_TEXT[params.get("range") || "30d"] || "Last 30 days"}`,
      `Area: ${AUDIT_AREAS[area]?.label || "Everything"}`,
      `Done by: ${whoText}`,
      params.get("q") ? `Search: "${params.get("q").slice(0, 100)}"` : "",
    ]
      .filter(Boolean)
      .join("  ·  ");
    const pdf = await createReport({ title: "Activity log", subtitle: filtersText, generatedBy: session.user.name });
    if (logs.length === 3000) pdf.paragraph("Showing the newest 3,000 entries. Narrow the filters, or download the CSV, for the rest.", { size: 8.5 });
    pdf.table(
      [
        { label: "When", width: 1.3 },
        { label: "Area", width: 1.1 },
        { label: "What", width: 1.4 },
        { label: "By", width: 1.2 },
        { label: "Details", width: 3 },
      ],
      logs.map((l) => {
        const a = auditAction(l.action);
        return [pdfDate(l.timestamp, true), AUDIT_AREAS[a.area]?.label || "", a.label, `${actorName(l.action, l.actor)}${l.actor?.role === "STUDENT" ? " (member)" : ""}`, l.target];
      }),
      { size: 8, empty: "Nothing matches these filters." }
    );
    return pdfResponse(await pdf.finish(), `activity-log-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  if (params.get("format") === "csv") {
    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      take: 20000,
      include: { actor: { select: { name: true, email: true, role: true } } },
    });
    // Text starting with = + - @ could run as a spreadsheet formula.
    const cell = (v) => {
      const s = String(v ?? "");
      return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
    };
    const rows = [
      ["When", "Area", "Action", "By", "By (email)", "Details"],
      ...logs.map((l) => {
        const a = auditAction(l.action);
        return [l.timestamp.toISOString(), AUDIT_AREAS[a.area]?.label || "", a.label, actorName(l.action, l.actor), l.actor?.email || "", l.target];
      }),
    ];
    return new NextResponse("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="activity-log-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const page = Math.max(1, Math.min(10000, Number(params.get("page")) || 1));
  const [logs, total, byAction, admins] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { actor: { select: { id: true, name: true, role: true } } },
    }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.groupBy({ by: ["action"], where: base, _count: true }),
    prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  // How many entries each area has with the other filters applied (for the tabs).
  const areaCounts = Object.fromEntries(Object.keys(AUDIT_AREAS).map((k) => [k, 0]));
  let all = 0;
  for (const row of byAction) {
    areaCounts[auditAction(row.action).area] = (areaCounts[auditAction(row.action).area] || 0) + row._count;
    all += row._count;
  }

  return NextResponse.json({
    logs: logs.map((l) => ({ id: l.id, action: l.action, target: l.target, timestamp: l.timestamp, actor: l.actor })),
    total,
    page,
    pageSize: PAGE_SIZE,
    areaCounts: { all, ...areaCounts },
    admins,
  });
}
