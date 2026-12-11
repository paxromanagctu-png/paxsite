import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { sendContactNotification, sendSystemEmail } from "@/lib/email";

// Public: a visitor sends a message from the Contact page. It is saved for the
// admin Messages inbox and emailed to the society (Reply-To = the sender).

const LIMITS = { name: 80, email: 120, subject: 120, message: 3000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (data.website) return NextResponse.json({ ok: true });

  const clean = {};
  const errors = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof data[field] === "string" ? data[field].trim() : "";
    if (value.length > max) errors[field] = `Please keep this under ${max} characters.`;
    clean[field] = value;
  }
  if (!clean.name) errors.name = "Please tell us your name.";
  if (!EMAIL.test(clean.email)) errors.email = "Please enter a valid email address so we can reply.";
  if (!clean.message) errors.message = "Please write a message.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
  }

  const limited = await rateLimit(`contact:${clientIp(request)}`, 20, 60 * 60);
  if (!limited.ok) {
    return NextResponse.json({ error: "You've sent several messages already. Please try again a little later." }, { status: 429 });
  }

  const saved = await prisma.contactMessage.create({
    data: { name: clean.name, email: clean.email, subject: clean.subject || null, message: clean.message },
  });

  // The message is safely stored even if an email can't be sent.
  await Promise.all([
    sendContactNotification(saved).catch((err) => console.error("[contact] notification email failed:", err.message)),
    sendSystemEmail("contactReply", saved.email, { name: saved.name, subject: saved.subject || "your message" }),
  ]);

  return NextResponse.json({ ok: true });
}
