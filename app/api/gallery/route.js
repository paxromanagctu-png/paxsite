import { NextResponse } from "next/server";
import { getGalleryMedia } from "@/lib/cloudinary";

export async function GET() {
  const media = await getGalleryMedia();
  return NextResponse.json(media);
}