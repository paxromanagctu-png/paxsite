import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit } from "@/lib/records";
import { PERSON_FIELDS, PERSON_GROUPS } from "@/lib/content/recordSpecs";
import { getPeople, peopleChanged, checkPerson } from "@/lib/people";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  return NextResponse.json({ people: await getPeople() });
}

// New people go to the end of their group (or term).
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, PERSON_FIELDS);
  checkPerson(body.group, data, errors);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });
  if (!PERSON_GROUPS[body.group].termRequired) data.term = data.term || null;

  const last = await prisma.societyPerson.aggregate({ where: { group: body.group }, _max: { displayOrder: true } });
  const person = await prisma.societyPerson.create({ data: { ...data, group: body.group, displayOrder: (last._max.displayOrder ?? -1) + 1 } });

  await audit(session, "UPDATED_PEOPLE", `Added ${person.name} (${person.role}) to ${PERSON_GROUPS[person.group].label}`);
  peopleChanged();
  return NextResponse.json({ person });
}

// Reorder one list (a group, or one term of past executives): { ids: [...] } in display order.
export async function PUT(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = await readJson(request);
  const ids = body?.ids;
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string")) {
    return NextResponse.json({ error: "Send { ids: [...] }." }, { status: 400 });
  }
  const found = await prisma.societyPerson.findMany({ where: { id: { in: ids } }, select: { group: true } });
  if (found.length !== ids.length || new Set(found.map((p) => p.group)).size !== 1) {
    return NextResponse.json({ error: "The list changed in another tab. Please reload." }, { status: 409 });
  }
  await prisma.$transaction(ids.map((id, i) => prisma.societyPerson.update({ where: { id }, data: { displayOrder: i } })));
  await audit(session, "UPDATED_PEOPLE", `Reordered ${PERSON_GROUPS[found[0].group].label}`);
  peopleChanged();
  return NextResponse.json({ ok: true });
}
