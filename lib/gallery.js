// Server-only gallery data. Photo files live on Cloudinary; photos, albums and
// categories are records in the database (a photo can be in many albums).
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";

export const GALLERY_FOLDER = "pax-romana-gctu/gallery";
const IMPORT_FLAG = "_system.galleryImported";

/** Cloudinary URL that works in every browser (HEIC → JPEG/WebP). */
export function galleryUrl(url) {
  return url.includes("/upload/f_auto") ? url : url.replace("/upload/", "/upload/f_auto,q_auto/");
}

export function toPhotoDTO(p) {
  return {
    id: p.id,
    publicId: p.publicId,
    src: galleryUrl(p.url),
    resourceType: p.resourceType,
    caption: p.caption,
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
  };
}

/**
 * One-time import of photos that were uploaded before albums moved to the database.
 * Old photos kept their album name ("eventName") and category ("category:<x>" tag) on Cloudinary.
 */
export async function ensureGalleryImported() {
  const done = await prisma.siteContent.findUnique({ where: { key: IMPORT_FLAG } });
  if (done) return;

  const resources = [];
  let cursor;
  do {
    let q = cloudinary.search.expression(`folder:${GALLERY_FOLDER}`).sort_by("created_at", "asc").with_field("tags").with_field("context").max_results(500);
    if (cursor) q = q.next_cursor(cursor);
    const res = await q.execute();
    resources.push(...res.resources);
    cursor = res.next_cursor;
  } while (cursor);

  await prisma.$transaction(async (tx) => {
    const albums = new Map(); // name -> album id
    const categories = new Map(); // name -> category id
    for (const r of resources) {
      const ctx = r.context?.custom || r.context || {}; // Search API returns context flat
      const photo = await tx.galleryPhoto.upsert({
        where: { publicId: r.public_id },
        update: {},
        create: {
          publicId: r.public_id,
          url: r.secure_url,
          resourceType: r.resource_type,
          caption: ctx.caption || "",
          width: r.width ?? null,
          height: r.height ?? null,
          createdAt: r.created_at ? new Date(r.created_at) : undefined,
        },
      });

      const albumName = (ctx.eventName || "").trim();
      if (!albumName) continue;
      const catName = (r.tags || []).find((t) => t.startsWith("category:"))?.slice(9).trim().toLowerCase();

      let categoryId = null;
      if (catName && catName !== "uncategorized") {
        if (!categories.has(catName)) {
          const c = await tx.galleryCategory.upsert({ where: { name: catName }, update: {}, create: { name: catName } });
          categories.set(catName, c.id);
        }
        categoryId = categories.get(catName);
      }
      if (!albums.has(albumName)) {
        const a = await tx.galleryAlbum.create({ data: { name: albumName, categoryId } });
        albums.set(albumName, a.id);
      }
      await tx.galleryAlbumPhoto.create({ data: { albumId: albums.get(albumName), photoId: photo.id } });
    }
    await tx.siteContent.create({ data: { key: IMPORT_FLAG, value: new Date().toISOString() } });
  }, { timeout: 120000, maxWait: 10000 });
}

const albumInclude = {
  category: true,
  coverPhoto: true,
  photos: { include: { photo: true }, orderBy: [{ position: "asc" }, { addedAt: "asc" }] },
};

function toAlbumDTO(a) {
  const photos = a.photos.map((ap) => toPhotoDTO(ap.photo));
  const cover = a.coverPhoto ? toPhotoDTO(a.coverPhoto) : photos.find((p) => p.resourceType === "image") || photos[0] || null;
  return {
    id: a.id,
    name: a.name,
    description: a.description,
    category: a.category ? { id: a.category.id, name: a.category.name } : null,
    coverPhotoId: a.coverPhotoId,
    cover,
    photos,
    updatedAt: a.updatedAt.toISOString(),
  };
}

/** Everything the admin screens need. */
export async function getAdminGallery() {
  await ensureGalleryImported().catch((err) => console.error("[gallery] import:", err.message));
  const [photos, albums, categories] = await Promise.all([
    prisma.galleryPhoto.findMany({ orderBy: { createdAt: "desc" }, include: { albums: { select: { albumId: true } } } }),
    prisma.galleryAlbum.findMany({ include: albumInclude, orderBy: { createdAt: "desc" } }),
    prisma.galleryCategory.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { albums: true } } } }),
  ]);
  return {
    photos: photos.map((p) => ({ ...toPhotoDTO(p), albumIds: p.albums.map((a) => a.albumId) })),
    albums: albums.map(toAlbumDTO),
    categories: categories.map((c) => ({ id: c.id, name: c.name, albumCount: c._count.albums })),
  };
}

/** Public gallery: albums that have photos, every photo, and the categories in use. */
export async function getPublicGallery() {
  await ensureGalleryImported().catch((err) => console.error("[gallery] import:", err.message));
  const [photos, albums] = await Promise.all([
    prisma.galleryPhoto.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.galleryAlbum.findMany({ include: albumInclude, orderBy: { createdAt: "desc" } }),
  ]);
  const albumDTOs = albums.map(toAlbumDTO).filter((a) => a.photos.length > 0);
  const categories = [...new Set(albumDTOs.map((a) => a.category?.name).filter(Boolean))].sort();
  return { photos: photos.map(toPhotoDTO), albums: albumDTOs, categories };
}

/** Newest gallery images, for the Home page photo grid. */
export async function getLatestGalleryImages(take = 6) {
  await ensureGalleryImported().catch((err) => console.error("[gallery] import:", err.message));
  const photos = await prisma.galleryPhoto.findMany({ where: { resourceType: "image" }, orderBy: { createdAt: "desc" }, take });
  return photos.map(toPhotoDTO);
}

export const normalizeCategoryName = (v) => String(v || "").trim().toLowerCase().replace(/\s+/g, " ");
