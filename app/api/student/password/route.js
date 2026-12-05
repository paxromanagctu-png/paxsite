import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";
import { passwordProblem } from "@/lib/passwords";
import { sendSystemEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  }

  const limited = await rateLimit(`password:${session.user.id}`, 5, 15 * 60);
  if (!limited.ok) return NextResponse.json({ message: "Too many attempts. Please wait a few minutes." }, { status: 429 });

  const { currentPassword, newPassword } = await request.json().catch(() => ({}));
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ message: "Both current and new password are required." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return NextResponse.json({ message: "User not found." }, { status: 404 });
  }

  const problem = passwordProblem(newPassword, user);
  if (problem) return NextResponse.json({ message: problem }, { status: 400 });

  const validCurrent = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!validCurrent) {
    return NextResponse.json({ message: "Current password is incorrect." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 12), passwordChangedAt: new Date() },
  });
  await Promise.all([
    logActivity("PASSWORD_CHANGED", `${user.name} changed their password`, user.id),
    sendSystemEmail("passwordChanged", user.email, { name: user.name, date: new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" }) }),
  ]);

  return NextResponse.json({ message: "Password updated." });
}
