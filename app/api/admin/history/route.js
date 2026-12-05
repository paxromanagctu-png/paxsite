import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, readJson, cleanFields, audit } from "@/lib/records";
import { HISTORY_FIELDS } from "@/lib/content/recordSpecs";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const entries = await prisma.historyEntry.findMany({ orderBy: [{ year: "asc" }, { createdAt: "asc" }] });
  return NextResponse.json({ entries });
}

// Admin-written milestones are published straight away.
export async function POST(request) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const body = (await readJson(request)) || {};
  const { data, errors } = cleanFields(body, HISTORY_FIELDS);
  if (Object.keys(errors).length) return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 400 });

  const entry = await prisma.historyEntry.create({ data: { ...data, status: "APPROVED" } });
  await audit(session, "UPDATED_HISTORY", `Added milestone "${entry.title}" (${entry.year})`);
  revalidatePath("/about/history");
  return NextResponse.json({ entry });
}
