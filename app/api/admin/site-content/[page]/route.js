import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { contentTag } from "@/lib/content/getPageContent";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { getDefinition, allFields } from "@/lib/content/definitions";
import { validateContent } from "@/lib/content/validate";
import { parseImageList } from "@/lib/content/images";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") return null;
  return session;
}

// Current saved overrides for a page (used by the editor after a save).
export async function GET(_request, { params }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const { page } = await params;
  const definition = getDefinition(page);
  if (!definition) return NextResponse.json({ error: "Unknown page." }, { status: 404 });

  const rows = await prisma.siteContent.findMany({ where: { key: { startsWith: `${page}.` } } });
  return NextResponse.json({ overrides: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}

// Save page text. Body: { values: { [key]: text } } — any subset of the page's fields.
export async function PUT(request, { params }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Not authorized." }, { status: 403 });

  const { page } = await params;
  const definition = getDefinition(page);
  if (!definition) return NextResponse.json({ error: "Unknown page." }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { errors, upserts, deletes } = validateContent(definition, body?.values);
  // Photos must come from this site's own Cloudinary account.
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloud) {
    const ours = (url) => url.startsWith(`https://res.cloudinary.com/${cloud}/`);
    for (const field of allFields(definition)) {
      const value = upserts[field.key];
      if (value === undefined) continue;
      if (field.type === "image" && value && !ours(value)) errors[field.key] = "Choose a photo from the media library.";
      if (field.type === "images" && parseImageList(value).some((u) => !ours(u))) errors[field.key] = "Choose photos from the media library only.";
    }
  }

  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Some fields need attention.", errors }, { status: 422 });
  }

  const existing = Object.fromEntries(
    (await prisma.siteContent.findMany({ where: { key: { startsWith: `${page}.` } } })).map((r) => [r.key, r.value])
  );
  const changedKeys = [
    ...Object.entries(upserts).filter(([k, v]) => existing[k] !== v).map(([k]) => k),
    ...deletes.filter((k) => k in existing),
  ];
  if (changedKeys.length === 0) return NextResponse.json({ ok: true, overrides: existing });

  await prisma.$transaction([
    ...Object.entries(upserts).map(([key, value]) =>
      prisma.siteContent.upsert({
        where: { key },
        update: { value, updatedBy: session.user.id },
        create: { key, value, updatedBy: session.user.id },
      })
    ),
    ...(deletes.length ? [prisma.siteContent.deleteMany({ where: { key: { in: deletes } } })] : []),
    prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "UPDATED_PAGE_TEXT",
        target: `Page: ${definition.title} (${changedKeys.length} field${changedKeys.length === 1 ? "" : "s"})`,
      },
    }),
  ]);

  revalidateTag(contentTag(page)); // portal pages and emails read the cached text
  // Sitewide text (e.g. footer) sets `sitewide: true` and refreshes every page.
  revalidatePath(definition.path, definition.sitewide ? "layout" : "page");
  for (const extra of definition.extraPaths || []) revalidatePath(extra);

  const rows = await prisma.siteContent.findMany({ where: { key: { startsWith: `${page}.` } } });
  return NextResponse.json({ ok: true, overrides: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
}
