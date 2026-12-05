import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit } from "@/lib/records";
import { EXECUTIVE_FIELDS } from "@/lib/content/recordSpecs";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const executives = await prisma.executive.findMany({ orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
  return NextResponse.json({ executives });
}

// New executives go to the end of the list.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, EXECUTIVE_FIELDS);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const last = await prisma.executive.aggregate({ _max: { displayOrder: true } });
  const executive = await prisma.executive.create({ data: { ...data, displayOrder: (last._max.displayOrder ?? -1) + 1 } });

  await audit(session, "UPDATED_EXECUTIVES", `Added ${executive.name} (${executive.position})`);
  revalidatePath("/about");
  return NextResponse.json({ executive });
}

// Reorder: { ids: [...] } in the new display order.
export async function PUT(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = await readJson(request);
  const ids = body?.ids;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    return NextResponse.json({ error: "Send { ids: [...] }." }, { status: 400 });
  }
  const existing = await prisma.executive.findMany({ select: { id: true } });
  if (ids.length !== existing.length || !existing.every((e) => ids.includes(e.id))) {
    return NextResponse.json({ error: "The list changed in another tab. Please reload." }, { status: 409 });
  }
  await prisma.$transaction(ids.map((id, i) => prisma.executive.update({ where: { id }, data: { displayOrder: i } })));
  await audit(session, "UPDATED_EXECUTIVES", "Reordered executives");
  revalidatePath("/about");
  return NextResponse.json({ ok: true });
}
