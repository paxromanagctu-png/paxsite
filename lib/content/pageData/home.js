// Server-only: records shown on the Home page (not editable text).
import { prisma } from "@/lib/prisma";
import { getLatestGalleryImages } from "@/lib/gallery";

export default async function loadHomeData() {
  const [announcements, photos] = await Promise.all([
    prisma.announcement
      .findMany({
        where: { status: "PUBLISHED", audience: { in: ["PUBLIC", "PUBLIC_ONLY"] } },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, body: true, category: true, isUrgent: true, createdAt: true, links: { orderBy: { position: "asc" }, select: { url: true, label: true } } },
      })
      .then((rows) => rows.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })))
      .catch((err) => {
        console.error("[home] announcements:", err.message);
        return [];
      }),
    getLatestGalleryImages(6)
      .then((photos) => photos.map(({ publicId, src, caption }) => ({ publicId, src, caption, eventName: "" })))
      .catch((err) => {
        console.error("[home] gallery:", err.message);
        return [];
      }),
  ]);

  return { announcements, photos };
}
