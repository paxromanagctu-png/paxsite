import { NextResponse } from "next/server";
import { checkUpload, readUploadForm, TOO_LARGE } from "@/lib/uploadCheck";
import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { GALLERY_FOLDER, toPhotoDTO } from "@/lib/gallery";
import { requireAdmin, galleryChanged, bad } from "@/lib/galleryAdmin";

// Admin only. Multipart { file, caption?, albumId? } → uploads to Cloudinary, adds the photo
// to the gallery, and to the album when albumId is given.
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const formData = await readUploadForm(request);
    if (!formData) return NextResponse.json({ error: TOO_LARGE }, { status: 413 });
    const file = formData.get("file");
    const caption = String(formData.get("caption") || "").trim().slice(0, 200);
    const albumId = formData.get("albumId") || null;

    const checked = await checkUpload(file, { allow: ["image", "video"] });
    if (checked.error) return bad(checked.error, checked.status || 400);

    const album = albumId ? await prisma.galleryAlbum.findUnique({ where: { id: albumId } }) : null;
    if (albumId && !album) return bad("Album not found.", 404);

    const result = await cloudinary.uploader.upload(`data:${checked.mime};base64,${checked.buffer.toString("base64")}`, {
      folder: GALLERY_FOLDER,
      resource_type: checked.kind,
      transformation: [{ width: 2000, crop: "limit" }],
    });

    const photo = await prisma.galleryPhoto.create({
      data: {
        publicId: result.public_id,
        url: result.secure_url,
        resourceType: result.resource_type,
        caption,
        width: result.width ?? null,
        height: result.height ?? null,
      },
    });

    if (album) {
      const last = await prisma.galleryAlbumPhoto.aggregate({ where: { albumId: album.id }, _max: { position: true } });
      await prisma.galleryAlbumPhoto.create({ data: { albumId: album.id, photoId: photo.id, position: (last._max.position ?? -1) + 1 } });
    }

    await galleryChanged(session, `Uploaded a gallery photo${album ? ` to album “${album.name}”` : ""}`);
    return NextResponse.json({ photo: toPhotoDTO(photo) });
  } catch (err) {
    console.error("Gallery upload failed:", err);
    return bad("Upload failed. Please try again.", 500);
  }
}
