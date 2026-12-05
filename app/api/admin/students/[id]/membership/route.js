import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit, bad } from "@/lib/records";
import { getSettings, membershipEnd } from "@/lib/dues";

// Adjust one student's membership: { enrolledAt: "YYYY-MM" } recalculates the end date;
// { membershipEndsAt: "YYYY-MM-DD" } sets it by hand (e.g. a delayed graduation).
// A student whose login was closed is reopened when the new end date is in the future.
export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "STUDENT") return bad("Student not found.", 404);

  const body = (await readJson(request)) || {};
  const data = {};
  const { membershipMonths } = await getSettings();
  if (body.enrolledAt) {
    const d = new Date(`${body.enrolledAt}-01T00:00:00Z`);
    if (!/^\d{4}-\d{2}$/.test(body.enrolledAt) || Number.isNaN(d.getTime()) || d > new Date()) return bad("Enter the month they enrolled (not in the future).");
    data.enrolledAt = d;
    data.membershipEndsAt = membershipEnd(d, membershipMonths);
  }
  if (body.membershipEndsAt) {
    const d = new Date(`${body.membershipEndsAt}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return bad("Enter a valid end date.");
    data.membershipEndsAt = d;
  }
  if (!data.membershipEndsAt) return bad("Send enrolledAt or membershipEndsAt.");
  data.reminderStage = 0;

  const reopen = user.status === "ALUMNI" && data.membershipEndsAt > new Date();
  if (reopen) Object.assign(data, { status: "APPROVED", membershipEndedAt: null });
  const updated = await prisma.user.update({ where: { id }, data });

  await audit(
    session,
    "UPDATED_MEMBERSHIP",
    `${user.name}: membership ends ${updated.membershipEndsAt.toISOString().slice(0, 10)}${reopen ? " (login reopened)" : ""}`
  );
  return NextResponse.json({ ok: true, membershipEndsAt: updated.membershipEndsAt, status: updated.status });
}
