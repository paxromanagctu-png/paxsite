// Server-only: published public announcements for the Announcements page.
import { prisma } from "@/lib/prisma";

export default async function loadAnnouncementsData() {
  const announcements = await prisma.announcement
    .findMany({
      where: { status: "PUBLISHED", audience: { in: ["PUBLIC", "PUBLIC_ONLY"] } },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, title: true, body: true, category: true, isUrgent: true, createdAt: true, links: { orderBy: { position: "asc" }, select: { url: true, label: true } } },
    })
    .then((rows) => rows.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })))
    .catch((err) => {
      console.error("[announcements] list:", err.message);
      return [];
    });
  return { announcements };
}
