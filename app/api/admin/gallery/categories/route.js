import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeCategoryName } from "@/lib/gallery";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

// POST { name } → create a category (names are stored lower-case and shown capitalised).
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  const name = normalizeCategoryName((await readJson(request))?.name);
  if (!name) return bad("Give the category a name.");
  if (name.length > 40) return bad("Category name is too long (40 characters max).");
  if (await prisma.galleryCategory.findUnique({ where: { name } })) return bad(`A category called “${name}” already exists.`);

  const category = await prisma.galleryCategory.create({ data: { name } });
  await galleryChanged(session, `Created gallery category “${name}”`);
  return NextResponse.json({ category });
}
