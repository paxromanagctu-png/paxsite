import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validUnsubscribe } from "@/lib/unsubscribe";

// POST { s: subscriberId, t: signature } from the unsubscribe page's button.
// (A button rather than the link itself, so email scanners opening links can't unsubscribe anyone.)
export async function POST(request) {
  const { s, t } = await request.json().catch(() => ({}));
  if (!validUnsubscribe(s, t)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  await prisma.newsletterSubscriber.deleteMany({ where: { id: s } });
  return NextResponse.json({ ok: true });
}
