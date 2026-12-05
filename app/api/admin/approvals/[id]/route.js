import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";
import { sendSystemEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { getSettings, membershipEnd, monthStart } from "@/lib/dues";

export async function POST(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await params; // Next.js 15+ requires awaiting params
  const { action } = await request.json(); // "approve" | "reject"

  if (!["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const targetUser = await prisma.user.findUnique({ where: { id } });
  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  let emailSent = true;

  if (action === "approve") {
    // Commit the DB change first — this is the part that actually matters.
    // Membership end follows the current rule from the enrollment month given at registration.
    const { membershipMonths } = await getSettings();
    await prisma.user.update({
      where: { id },
      data: {
        status: "APPROVED",
        // Monthly dues start from the month they are approved.
        duesFrom: targetUser.duesFrom || monthStart(new Date()),
        ...(targetUser.enrolledAt ? { membershipEndsAt: membershipEnd(targetUser.enrolledAt, membershipMonths), reminderStage: 0 } : {}),
      },
    });

    // Email is best-effort: don't let an SMTP hiccup undo/hide a real approval.
    emailSent = await sendSystemEmail("approved", targetUser.email, { name: targetUser.name });
    await logActivity("APPROVED_USER", `${targetUser.name} (${targetUser.email})`, session.user.id);

    return NextResponse.json({ success: true, emailSent });
  }

  if (action === "reject") {
    emailSent = await sendSystemEmail("rejected", targetUser.email, { name: targetUser.name });
    await prisma.$transaction([prisma.verificationToken.deleteMany({ where: { userId: id } }), prisma.user.delete({ where: { id } })]);
    await logActivity("REJECTED_USER", `${targetUser.name} (${targetUser.email})`, session.user.id);

    return NextResponse.json({ success: true, emailSent });
  }
}