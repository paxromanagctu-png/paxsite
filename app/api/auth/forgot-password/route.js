import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSystemEmail, siteUrl } from "@/lib/email";
import { createResetToken, RESET_MINUTES } from "@/lib/passwordReset";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Same answer whether or not the email has an account, so nobody can use this to find members.
const DONE = { message: "If that email belongs to an account, a reset link is on its way. Please check your inbox (and spam folder)." };

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const [byIp, byEmail] = await Promise.all([rateLimit(`reset-ip:${clientIp(request)}`, 10, 3600), rateLimit(`reset:${email}`, 3, 3600)]);
  if (!byIp.ok) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  if (!byEmail.ok) return NextResponse.json(DONE); // quietly stop repeat emails to one inbox

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, status: true } });
  if (user && (user.status === "APPROVED" || user.status === "PENDING")) {
    const token = await createResetToken(user.id);
    await sendSystemEmail("passwordReset", user.email, { name: user.name, minutes: String(RESET_MINUTES) }, { buttonUrl: `${siteUrl()}/reset-password?token=${token}` });
  }
  return NextResponse.json(DONE);
}
