import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { inviteForToken } from "@/lib/adminInvites";
import { passwordProblem } from "@/lib/passwords";
import { logActivity } from "@/lib/activity";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const INVALID = "This invitation has expired, was cancelled, or was already used. Ask an admin to send a new one.";

// POST { token, name, password } for someone new, or { token, currentPassword } when
// the invited email already has a member account (it becomes an admin account).
export async function POST(request) {
  const limited = await rateLimit(`admin-invite-accept:${clientIp(request)}`, 10, 15 * 60);
  if (!limited.ok) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });

  const body = await request.json().catch(() => ({}));
  const found = await inviteForToken(body.token);
  if (!found) return NextResponse.json({ error: INVALID }, { status: 400 });
  const { invite, existing } = found;

  let user;
  if (existing) {
    if (existing.role === "ADMIN") return NextResponse.json({ error: "This account is already an admin. Please sign in." }, { status: 409 });
    const ok = await bcrypt.compare(String(body.currentPassword || ""), existing.passwordHash);
    if (!ok) return NextResponse.json({ error: "That password isn't right. Use the password you already sign in with." }, { status: 400 });
    user = await prisma.$transaction(async (tx) => {
      const claimed = await tx.adminInvite.updateMany({ where: { id: invite.id, acceptedAt: null }, data: { acceptedAt: new Date() } });
      if (!claimed.count) return null;
      return tx.user.update({
        where: { id: existing.id },
        data: { role: "ADMIN", status: "APPROVED", emailVerified: true, membershipEndedAt: null, passwordChangedAt: new Date() },
        select: { id: true, name: true, email: true },
      });
    });
  } else {
    const name = String(body.name || "").trim().replace(/\s+/g, " ");
    if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    const problem = passwordProblem(body.password, { email: invite.email, name });
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });
    const passwordHash = await bcrypt.hash(body.password, 12);
    user = await prisma.$transaction(async (tx) => {
      const claimed = await tx.adminInvite.updateMany({ where: { id: invite.id, acceptedAt: null }, data: { acceptedAt: new Date() } });
      if (!claimed.count) return null;
      return tx.user.create({
        data: { name, email: invite.email, passwordHash, role: "ADMIN", status: "APPROVED", emailVerified: true },
        select: { id: true, name: true, email: true },
      });
    });
  }
  if (!user) return NextResponse.json({ error: INVALID }, { status: 400 });

  await logActivity(
    "ADMIN_INVITE_ACCEPTED",
    `${user.name} (${user.email}) accepted ${invite.invitedBy?.name ? `${invite.invitedBy.name}'s` : "an"} invitation and is now an admin${existing ? " (was a member account)" : ""}`,
    user.id
  );
  return NextResponse.json({ ok: true, email: user.email });
}
