import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

async function load(request, params) {
  const { session, error } = await requireAdmin();
  if (error) return { error };
  const { id } = await params;
  const album = await prisma.galleryAlbum.findUnique({ where: { id } });
  if (!album) return { error: bad("Album not found.", 404) };
  const body = await readJson(request);
  const photoIds = Array.isArray(body?.photoIds) ? [...new Set(body.photoIds.filter((x) => typeof x === "string"))] : [];
  if (photoIds.length === 0 || photoIds.length > 1000) return { error: bad("Choose at least one photo.") };
  return { session, album, photoIds };
}

// POST { photoIds } → add existing gallery photos to the album (already-added ones are skipped).
export async function POST(request, { params }) {
  const { session, album, photoIds, error } = await load(request, params);
  if (error) return error;

  const existing = await prisma.galleryPhoto.findMany({ where: { id: { in: photoIds } }, select: { id: true } });
  const last = await prisma.galleryAlbumPhoto.aggregate({ where: { albumId: album.id }, _max: { position: true } });
  let position = (last._max.position ?? -1) + 1;
  const result = await prisma.galleryAlbumPhoto.createMany({
    data: existing.map((p) => ({ albumId: album.id, photoId: p.id, position: position++ })),
    skipDuplicates: true,
  });

  await galleryChanged(session, `Added ${result.count} photo(s) to album “${album.name}”`);
  return NextResponse.json({ ok: true, added: result.count });
}

// DELETE { photoIds } → take photos out of the album. The photos themselves are kept.
export async function DELETE(request, { params }) {
  const { session, album, photoIds, error } = await load(request, params);
  if (error) return error;

  const result = await prisma.galleryAlbumPhoto.deleteMany({ where: { albumId: album.id, photoId: { in: photoIds } } });
  if (album.coverPhotoId && photoIds.includes(album.coverPhotoId)) {
    await prisma.galleryAlbum.update({ where: { id: album.id }, data: { coverPhotoId: null } });
  }
  await galleryChanged(session, `Removed ${result.count} photo(s) from album “${album.name}” (photos kept)`);
  return NextResponse.json({ ok: true, removed: result.count });
}
