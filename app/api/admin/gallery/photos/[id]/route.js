import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

// PATCH { caption } → edit a photo's caption (shown in every album it is in).
export async function PATCH(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
  if (!photo) return bad("Photo not found.", 404);
  const caption = String((await readJson(request))?.caption ?? "").trim();
  if (caption.length > 200) return bad("Caption is too long (200 characters max).");

  await prisma.galleryPhoto.update({ where: { id }, data: { caption } });
  await galleryChanged(session, `Edited caption of a gallery photo`);
  return NextResponse.json({ ok: true });
}

// DELETE → deletes the photo for good: from Cloudinary, from the gallery and from every album.
export async function DELETE(_request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const photo = await prisma.galleryPhoto.findUnique({ where: { id } });
  if (!photo) return bad("Photo not found.", 404);

  try {
    const res = await cloudinary.uploader.destroy(photo.publicId, { resource_type: photo.resourceType });
    if (res.result !== "ok" && res.result !== "not found") throw new Error(res.result);
  } catch (err) {
    console.error("[gallery] Cloudinary delete failed:", err);
    return bad("Cloudinary could not delete the file. Please try again.", 502);
  }

  await prisma.galleryPhoto.delete({ where: { id } }); // album links and covers clear automatically
  await galleryChanged(session, `Permanently deleted a gallery photo`);
  return NextResponse.json({ ok: true });
}
