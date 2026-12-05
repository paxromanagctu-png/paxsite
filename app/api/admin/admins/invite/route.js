import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { createAdminInvite, INVITE_DAYS } from "@/lib/adminInvites";
import { sendSystemEmail, siteUrl } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { rateLimit } from "@/lib/rateLimit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST { name, email }: send (or re-send) an invitation to become an admin.
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const limited = await rateLimit(`admin-invite:${session.user.id}`, 10, 60 * 60);
  if (!limited.ok) return NextResponse.json({ error: "You've sent a lot of invitations. Please wait a while and try again." }, { status: 429 });

  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().replace(/\s+/g, " ");
  const email = String(body.email || "").trim().toLowerCase();
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Please enter their name." }, { status: 400 });
  if (!EMAIL.test(email) || email.length > 120) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  if (existing?.role === "ADMIN") return NextResponse.json({ error: "That person is already an admin." }, { status: 409 });

  const token = await createAdminInvite({ email, name, invitedById: session.user.id });
  const sent = await sendSystemEmail(
    "adminInvite",
    email,
    { name, inviter: session.user.name, days: String(INVITE_DAYS) },
    { buttonUrl: `${siteUrl()}/admin-invite?token=${token}` }
  );
  await logActivity("ADMIN_INVITED", `Invited ${name} (${email}) to become an admin${existing ? " (has a member account)" : ""}`, session.user.id);

  if (!sent) return NextResponse.json({ error: "The invitation was saved, but the email couldn't be sent. Please try “Resend” in a moment." }, { status: 502 });
  return NextResponse.json({ message: `Invitation sent to ${email}.` });
}
