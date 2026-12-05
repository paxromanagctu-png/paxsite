import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit, bad } from "@/lib/records";
import { PERSON_FIELDS, PERSON_GROUPS } from "@/lib/content/recordSpecs";
import { peopleChanged, checkPerson } from "@/lib/people";

export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const found = await prisma.societyPerson.findUnique({ where: { id } });
  if (!found) return bad("This person is no longer in the list. Please reload.", 404);

  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, PERSON_FIELDS, { partial: true });
  const group = "group" in body ? body.group : found.group;
  checkPerson(group, { term: found.term, ...data }, errors);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  if (group !== found.group) {
    // Moving to another group puts them at the end of it.
    const last = await prisma.societyPerson.aggregate({ where: { group }, _max: { displayOrder: true } });
    Object.assign(data, { group, displayOrder: (last._max.displayOrder ?? -1) + 1 });
  }
  const person = await prisma.societyPerson.update({ where: { id }, data });

  await audit(session, "UPDATED_PEOPLE", `Edited ${person.name} (${person.role}, ${PERSON_GROUPS[person.group].label})`);
  peopleChanged();
  return NextResponse.json({ person });
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const found = await prisma.societyPerson.findUnique({ where: { id } });
  if (!found) return bad("This person is no longer in the list. Please reload.", 404);
  await prisma.societyPerson.delete({ where: { id } });
  await audit(session, "UPDATED_PEOPLE", `Removed ${found.name} (${found.role}) from ${PERSON_GROUPS[found.group].label}`);
  peopleChanged();
  return NextResponse.json({ ok: true });
}
