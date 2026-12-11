import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { userForResetToken } from "@/lib/passwordReset";
import { passwordProblem } from "@/lib/passwords";
import { sendSystemEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { rateLimit, clientIp, clearRateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  const limited = await rateLimit(`reset-use:${clientIp(request)}`, 50, 3600);
  if (!limited.ok) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const { token, password } = await request.json().catch(() => ({}));
  const user = await userForResetToken(token);
  if (!user) return NextResponse.json({ error: "This reset link has expired or was already used. Please ask for a new one." }, { status: 400 });

  const problem = passwordProblem(password, user);
  if (problem) return NextResponse.json({ error: problem, field: "password" }, { status: 400 });

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 12), passwordChangedAt: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { userId: user.id } }),
  ]);
  await Promise.all([
    clearRateLimit(`signin:${user.email}`),
    logActivity("PASSWORD_RESET", `${user.name} reset their password with an email link`, user.id),
    sendSystemEmail("passwordChanged", user.email, { name: user.name, date: new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" }) }),
  ]);
  return NextResponse.json({ ok: true });
}
