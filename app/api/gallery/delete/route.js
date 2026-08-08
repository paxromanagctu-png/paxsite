import { NextResponse } from "next/server";
import { deleteGalleryMedia } from "@/lib/cloudinary";

export async function POST(request) {
  const { publicId, resourceType } = await request.json();

  if (!publicId) {
    return NextResponse.json({ error: "publicId is required" }, { status: 400 });
  }

  await deleteGalleryMedia(publicId, resourceType);
  return NextResponse.json({ success: true });
}