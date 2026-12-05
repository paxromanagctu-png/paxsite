import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

// PATCH { name?, description?, categoryId? (null = none), coverPhotoId? (null = automatic) }
export async function PATCH(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const album = await prisma.galleryAlbum.findUnique({ where: { id } });
  if (!album) return bad("Album not found.", 404);

  const body = (await readJson(request)) || {};
  const data = {};
  if ("name" in body) {
    const name = String(body.name || "").trim();
    if (!name) return bad("Album name cannot be empty.");
    if (name.length > 80) return bad("Album name is too long (80 characters max).");
    data.name = name;
  }
  if ("description" in body) {
    const description = String(body.description || "").trim();
    if (description.length > 300) return bad("Description is too long (300 characters max).");
    data.description = description;
  }
  if ("categoryId" in body) {
    if (body.categoryId && !(await prisma.galleryCategory.findUnique({ where: { id: body.categoryId } }))) return bad("Category not found.");
    data.categoryId = body.categoryId || null;
  }
  if ("coverPhotoId" in body) {
    if (body.coverPhotoId) {
      const inAlbum = await prisma.galleryAlbumPhoto.findUnique({ where: { albumId_photoId: { albumId: id, photoId: body.coverPhotoId } } });
      if (!inAlbum) return bad("The cover must be a photo in this album.");
    }
    data.coverPhotoId = body.coverPhotoId || null;
  }

  await prisma.galleryAlbum.update({ where: { id }, data });
  await galleryChanged(session, `Edited album “${data.name || album.name}”`);
  return NextResponse.json({ ok: true });
}

// DELETE → removes the album only. Its photos stay in the gallery and in other albums.
export async function DELETE(_request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const album = await prisma.galleryAlbum.findUnique({ where: { id } });
  if (!album) return bad("Album not found.", 404);
  await prisma.galleryAlbum.delete({ where: { id } });
  await galleryChanged(session, `Deleted album “${album.name}” (photos kept)`);
  return NextResponse.json({ ok: true });
}
