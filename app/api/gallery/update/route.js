import { NextResponse } from "next/server";
import { updateGalleryMedia } from "@/lib/cloudinary";

export async function POST(request) {
  try {
    const { publicId, resourceType, category, caption, eventName } = await request.json();

    if (!publicId) {
      return NextResponse.json({ error: "publicId is required" }, { status: 400 });
    }

    await updateGalleryMedia(publicId, resourceType || "image", { category, caption, eventName });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Cloudinary update failed:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}