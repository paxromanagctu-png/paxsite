import { NextResponse } from "next/server";
import { getAdminGallery } from "@/lib/gallery";
import { requireAdmin } from "@/lib/galleryAdmin";

export const dynamic = "force-dynamic";

// GET → { photos, albums, categories } for Content → Gallery.
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json(await getAdminGallery());
}
