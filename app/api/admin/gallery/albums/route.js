import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

// POST { name, description?, categoryId? } → create an empty album.
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const body = await readJson(request);
  const name = String(body?.name || "").trim();
  const description = String(body?.description || "").trim();
  if (!name) return bad("Give the album a name.");
  if (name.length > 80) return bad("Album name is too long (80 characters max).");
  if (description.length > 300) return bad("Description is too long (300 characters max).");

  let categoryId = body?.categoryId || null;
  if (categoryId && !(await prisma.galleryCategory.findUnique({ where: { id: categoryId } }))) categoryId = null;

  const album = await prisma.galleryAlbum.create({ data: { name, description, categoryId } });
  await galleryChanged(session, `Created album “${name}”`);
  return NextResponse.json({ album: { id: album.id } });
}
