import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit, bad } from "@/lib/records";
import { EXECUTIVE_FIELDS } from "@/lib/content/recordSpecs";

export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, EXECUTIVE_FIELDS, { partial: true });
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const found = await prisma.executive.findUnique({ where: { id } });
  if (!found) return bad("This executive no longer exists. Please reload.", 404);
  const executive = await prisma.executive.update({ where: { id }, data });

  await audit(session, "UPDATED_EXECUTIVES", `Edited ${executive.name} (${executive.position})`);
  revalidatePath("/about");
  return NextResponse.json({ executive });
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const found = await prisma.executive.findUnique({ where: { id } });
  if (!found) return bad("This executive no longer exists. Please reload.", 404);
  await prisma.executive.delete({ where: { id } });

  await audit(session, "UPDATED_EXECUTIVES", `Removed ${found.name} (${found.position})`);
  revalidatePath("/about");
  return NextResponse.json({ ok: true });
}
