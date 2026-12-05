import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";
import { receiptPdf } from "@/lib/receiptPdf";
import { pdfResponse } from "@/lib/pdf";

// GET: the PDF receipt for a successful payment. Members can only get their own;
// admins can get any (including donations from visitors without an account).
export async function GET(request, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.closed) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const { id } = await params;
  if (typeof id !== "string" || id.length > 40) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });

  const payment = await prisma.payment.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      amount: true,
      paymentType: true,
      paystackReference: true,
      createdAt: true,
      status: true,
      donorName: true,
      isAnonymous: true,
      user: { select: { name: true, studentId: true } },
    },
  });
  const allowed = payment && payment.status === "SUCCESS" && (payment.userId === session.user.id || session.user.role === "ADMIN");
  // Same answer whether it doesn't exist or isn't theirs, so ids can't be probed.
  if (!allowed) return NextResponse.json({ error: "Receipt not found." }, { status: 404 });

  const { bytes, number } = await receiptPdf(payment, await getPageContent("member-messages"));
  const inline = new URL(request.url).searchParams.get("view") === "1";
  return pdfResponse(bytes, `receipt-${number}.pdf`, { inline });
}
