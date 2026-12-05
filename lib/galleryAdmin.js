// Server-only helpers shared by the admin gallery API routes.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

/** Returns the admin session, or a 403 response to return as-is. */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN" || session.closed) return { error: NextResponse.json({ error: "Not authorized." }, { status: 403 }) };
  return { session };
}

/** Record the change in the audit log and refresh the public pages that show gallery photos. */
export async function galleryChanged(session, target) {
  await prisma.auditLog
    .create({ data: { actorId: session.user.id, action: "UPDATED_GALLERY", target } })
    .catch((err) => console.error("[gallery] audit:", err.message));
  revalidatePath("/gallery");
  revalidatePath("/");
}

export function bad(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
