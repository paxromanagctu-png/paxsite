import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";
import { sendApprovalEmail, sendRejectionEmail } from "@/lib/email";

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
    await prisma.user.update({ where: { id }, data: { status: "APPROVED" } });

    // Email is best-effort: don't let an SMTP hiccup undo/hide a real approval.
    try {
      await sendApprovalEmail(targetUser.email, targetUser.name);
    } catch (err) {
      console.error("Approval email failed to send:", err);
      emailSent = false;
    }

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "APPROVED_USER",
        target: `User: ${targetUser.email}`,
      },
    });

    return NextResponse.json({ success: true, emailSent });
  }

  if (action === "reject") {
    try {
      await sendRejectionEmail(targetUser.email, targetUser.name);
    } catch (err) {
      console.error("Rejection email failed to send:", err);
      emailSent = false;
    }

    await prisma.user.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "REJECTED_USER",
        target: `User: ${targetUser.email}`,
      },
    });

    return NextResponse.json({ success: true, emailSent });
  }
}