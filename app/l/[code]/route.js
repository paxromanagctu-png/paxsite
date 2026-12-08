// Short links from SMS: /l/<code> opens the link it stands for and counts the tap.
// Link-preview robots (WhatsApp, iMessage, Google…) are sent on without being counted.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PREVIEW_BOTS = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|skype|embedly|applebot|google-?(read|inspection)/i;

export async function GET(request, { params }) {
  const { code } = await params;
  const fallback = new URL("/announcements", request.url);
  if (!/^[a-z0-9]{3,12}$/.test(code)) return NextResponse.redirect(fallback, 302);

  const link = await prisma.announcementLink.findUnique({ where: { code }, select: { id: true, url: true } }).catch(() => null);
  if (!link) return NextResponse.redirect(fallback, 302);

  if (!PREVIEW_BOTS.test(request.headers.get("user-agent") || "")) {
    await prisma.announcementLink.update({ where: { id: link.id }, data: { clicks: { increment: 1 } } }).catch(() => {});
  }
  const res = NextResponse.redirect(link.url, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}
