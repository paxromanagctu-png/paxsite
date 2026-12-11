import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { logActivity } from "@/lib/activity";

// Public: an alumnus shares a story for the Our History timeline.
// Entries are created as PENDING and appear only after an admin approves them
// (Content Management → History).

const LIMITS = { name: 80, year: 20, title: 120, body: 2000 };
export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (data.website) return NextResponse.json({ ok: true });

  const limited = await rateLimit(`history:${clientIp(request)}`, 20, 60 * 60);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });
  }

  const clean = {};
  const errors = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof data[field] === "string" ? data[field].trim() : "";
    if (!value) errors[field] = "Required.";
    else if (value.length > max) errors[field] = `Keep it under ${max} characters.`;
    clean[field] = value;
  }
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please complete every field.", errors }, { status: 422 });
  }

  const entry = await prisma.historyEntry.create({
    data: {
      title: clean.title,
      body: clean.body,
      year: clean.year,
      submittedBy: clean.name,
      status: "PENDING",
    },
  });

  await logActivity("HISTORY_SUBMITTED", `${clean.name} shared “${entry.title}” (${entry.year}) — waiting for review`);
  return NextResponse.json({ ok: true });
}
