import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit, bad } from "@/lib/records";
import { sendSystemEmail } from "@/lib/email";
import { unsubscribeUrl } from "@/lib/unsubscribe";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SHOWN = 500;

// Text starting with = + - @ could run as a spreadsheet formula.
const cell = (v) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

// GET ?q=&format=csv : the newsletter subscribers, newest first.
export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const params = new URL(request.url).searchParams;
  const q = (params.get("q") || "").trim().toLowerCase().slice(0, 100);
  const where = q ? { email: { contains: q } } : {};
  const csv = params.get("format") === "csv";

  const [subscribers, matching, total, lastWeek] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ where, orderBy: { createdAt: "desc" }, take: csv ? 50000 : SHOWN }),
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
  ]);

  // Mark subscribers who are also members (they get member emails anyway).
  const members = await prisma.user.findMany({
    where: { email: { in: subscribers.map((s) => s.email) } },
    select: { email: true, role: true },
  });
  const roleByEmail = Object.fromEntries(members.map((m) => [m.email.toLowerCase(), m.role]));
  const list = subscribers.map((s) => ({ id: s.id, email: s.email, createdAt: s.createdAt, role: roleByEmail[s.email] || null }));

  if (csv) {
    const rows = [
      ["Email", "Subscribed", "Also a"],
      ...list.map((s) => [s.email, s.createdAt.toISOString().slice(0, 10), s.role === "ADMIN" ? "Admin" : s.role === "STUDENT" ? "Member" : ""]),
    ];
    return new NextResponse("﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ subscribers: list, matching, total, lastWeek, shown: SHOWN });
}

// POST { email } : add someone who asked to join (for example on a sign-up sheet).
// They get the usual welcome email, with its unsubscribe link.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL_REGEX.test(email) || email.length > 254) return bad("Please enter a valid email address.");

  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  if (existing) return bad(`${email} is already subscribed.`, 409);

  const subscriber = await prisma.newsletterSubscriber.create({ data: { email } });
  await sendSystemEmail("newsletterWelcome", email, { name: "friend" }, { unsubscribe: unsubscribeUrl(subscriber.id) });
  await audit(session, "NEWSLETTER_ADDED", `Added ${email} to the newsletter`);
  return NextResponse.json({ subscriber });
}
