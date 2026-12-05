import { NextResponse } from "next/server";
import { getPublicGallery } from "@/lib/gallery";

// Public: { photos, albums, categories } for the gallery.
export async function GET() {
  return NextResponse.json(await getPublicGallery());
}
