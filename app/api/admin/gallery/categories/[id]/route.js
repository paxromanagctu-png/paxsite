import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeCategoryName } from "@/lib/gallery";
import { requireAdmin, galleryChanged, bad, readJson } from "@/lib/galleryAdmin";

// PATCH { name } → rename a category.
export async function PATCH(request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const category = await prisma.galleryCategory.findUnique({ where: { id } });
  if (!category) return bad("Category not found.", 404);
  const name = normalizeCategoryName((await readJson(request))?.name);
  if (!name) return bad("Category name cannot be empty.");
  if (name.length > 40) return bad("Category name is too long (40 characters max).");
  const clash = await prisma.galleryCategory.findUnique({ where: { name } });
  if (clash && clash.id !== id) return bad(`A category called “${name}” already exists.`);

  await prisma.galleryCategory.update({ where: { id }, data: { name } });
  await galleryChanged(session, `Renamed gallery category “${category.name}” → “${name}”`);
  return NextResponse.json({ ok: true });
}

// DELETE → removes the category; its albums simply become uncategorised.
export async function DELETE(_request, { params }) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const category = await prisma.galleryCategory.findUnique({ where: { id } });
  if (!category) return bad("Category not found.", 404);
  await prisma.galleryCategory.delete({ where: { id } });
  await galleryChanged(session, `Deleted gallery category “${category.name}” (albums kept)`);
  return NextResponse.json({ ok: true });
}
