import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit, bad } from "@/lib/records";
import { HISTORY_FIELDS } from "@/lib/content/recordSpecs";

// Edit an entry and/or change its status: APPROVED (published) or PENDING (hidden, awaiting review).
export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, HISTORY_FIELDS, { partial: true });
  if ("status" in body) {
    if (!["PENDING", "APPROVED"].includes(body.status)) errors.status = "Invalid status.";
    else data.status = body.status;
  }
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const found = await prisma.historyEntry.findUnique({ where: { id } });
  if (!found) return bad("This entry no longer exists. Please reload.", 404);
  const entry = await prisma.historyEntry.update({ where: { id }, data });

  const what =
    data.status && data.status !== found.status ? (data.status === "APPROVED" ? "Published" : "Unpublished") : "Edited";
  await audit(session, "UPDATED_HISTORY", `${what} "${entry.title}" (${entry.year})`);
  revalidatePath("/about/history");
  return NextResponse.json({ entry });
}

export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const found = await prisma.historyEntry.findUnique({ where: { id } });
  if (!found) return bad("This entry no longer exists. Please reload.", 404);
  await prisma.historyEntry.delete({ where: { id } });
  await audit(session, "UPDATED_HISTORY", `Deleted "${found.title}" (${found.year})`);
  revalidatePath("/about/history");
  return NextResponse.json({ ok: true });
}
