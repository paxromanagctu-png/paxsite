import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";
import { verifyPaystackTransaction, tierForAmount } from "@/lib/paystack";

export async function POST(request) {
  try {
    const body = await request.json();
    const { reference, type } = body; // type: "donation" | "dues"

    if (!reference || !type) {
      return NextResponse.json({ error: "Missing reference or type." }, { status: 400 });
    }

    // Independently confirm with Paystack — this is the step that actually matters.
    const verified = await verifyPaystackTransaction(reference);

    if (verified.status !== "success") {
      return NextResponse.json(
        { error: "Payment was not successful.", paystackStatus: verified.status },
        { status: 400 }
      );
    }

    const amountGHS = verified.amount / 100; // Paystack returns pesewas

    // Prevent double-recording if verify is somehow called twice for the same reference
    const existing = await prisma.payment.findUnique({ where: { paystackReference: reference } });
    if (existing) {
      return NextResponse.json({ message: "Already recorded.", payment: existing });
    }

    if (type === "donation") {
      const { name, email, isAnonymous } = body;

      const payment = await prisma.payment.create({
        data: {
          amount: amountGHS,
          paystackReference: reference,
          paymentType: "DONATION",
          donorName: isAnonymous ? null : name,
          isAnonymous: Boolean(isAnonymous),
          status: "SUCCESS",
        },
      });

      await prisma.patron.create({
        data: {
          paymentId: payment.id,
          displayName: isAnonymous ? "Anonymous" : name,
          tier: tierForAmount(amountGHS),
          showPublicly: !isAnonymous,
        },
      });

      return NextResponse.json({ message: "Donation recorded.", payment });
    }

    if (type === "dues") {
      const session = await getServerSession(authOptions);
      if (!session?.user) {
        return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
      }

      const { duesRecordId } = body;
      const duesRecord = await prisma.duesRecord.findUnique({ where: { id: duesRecordId } });

      if (!duesRecord || duesRecord.userId !== session.user.id) {
        return NextResponse.json({ error: "Dues record not found." }, { status: 404 });
      }

      const payment = await prisma.payment.create({
        data: {
          userId: session.user.id,
          duesRecordId: duesRecord.id,
          amount: amountGHS,
          paystackReference: reference,
          paymentType: "DUES",
          status: "SUCCESS",
        },
      });

      const newAmountPaid = Number(duesRecord.amountPaid) + amountGHS;
      const newStatus =
        newAmountPaid >= Number(duesRecord.amountOwed) ? "PAID" : "PARTIAL";

      await prisma.duesRecord.update({
        where: { id: duesRecord.id },
        data: { amountPaid: newAmountPaid, status: newStatus },
      });

      return NextResponse.json({ message: "Dues payment recorded.", payment });
    }

    return NextResponse.json({ error: "Invalid payment type." }, { status: 400 });
  } catch (err) {
    console.error("Payment verification failed:", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}