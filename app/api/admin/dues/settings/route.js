import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, audit } from "@/lib/records";
import { getSettings, saveSettings, membershipEnd } from "@/lib/dues";

// Membership length and dues-reminder timing. Changing the length moves the end
// date of every active member whose date still follows the old rule; dates an
// admin set by hand for a particular student are left alone.
export async function PUT(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const months = Number(body.membershipMonths);
  const days = Array.isArray(body.reminderDays) ? body.reminderDays.map(Number) : [];
  const errors = {};
  if (!Number.isInteger(months) || months < 12 || months > 120) errors.membershipMonths = "Enter between 12 and 120 months.";
  if (days.length === 0 || days.length > 4 || days.some((d) => !Number.isInteger(d) || d < 1 || d > 365)) {
    errors.reminderDays = "Enter 1 to 4 whole numbers of days, e.g. 60, 14.";
  }
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const before = await getSettings();
  const reminderDays = [...new Set(days)].sort((a, b) => b - a);
  await saveSettings({ membershipMonths: months, reminderDays }, session.user.id);

  let moved = 0;
  if (months !== before.membershipMonths) {
    const members = await prisma.user.findMany({
      where: { role: "STUDENT", status: "APPROVED", enrolledAt: { not: null } },
      select: { id: true, enrolledAt: true, membershipEndsAt: true },
    });
    // One batch for every member who follows the rule, not one round trip each.
    const follow = members.filter(
      (m) => !m.membershipEndsAt || m.membershipEndsAt.getTime() === membershipEnd(m.enrolledAt, before.membershipMonths).getTime(),
    );
    await prisma.$transaction(
      follow.map((m) => prisma.user.update({ where: { id: m.id }, data: { membershipEndsAt: membershipEnd(m.enrolledAt, months), reminderStage: 0 } })),
    );
    moved = follow.length;
  }

  await audit(session, "UPDATED_DUES", `Membership rules: ${months} months, reminders ${reminderDays.join(" & ")} days before${moved ? ` (${moved} end dates updated)` : ""}`);
  return NextResponse.json({ ok: true, moved });
}
