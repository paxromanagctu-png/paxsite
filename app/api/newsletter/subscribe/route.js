import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendSystemEmail } from "@/lib/email";
import { unsubscribeUrl } from "@/lib/unsubscribe";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const limited = await rateLimit(`newsletter:${clientIp(request)}`, 30, 60 * 60);
    if (!limited.ok) return NextResponse.json({ error: "Too many sign-ups from this network. Please try again later." }, { status: 429 });

    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // Subscribing again with the same email just succeeds quietly (and gets no second welcome).
    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (!existing) {
      const subscriber = await prisma.newsletterSubscriber.create({ data: { email } });
      await sendSystemEmail("newsletterWelcome", email, { name: "friend" }, { unsubscribe: unsubscribeUrl(subscriber.id) });
    }

    return NextResponse.json({ message: "Subscribed!" });
  } catch (err) {
    console.error("Newsletter subscribe failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
