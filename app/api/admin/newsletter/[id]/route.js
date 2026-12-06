import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, audit, bad } from "@/lib/records";

// Remove a subscriber (for example, someone who asked by message to stop receiving emails).
export async function DELETE(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  const subscriber = await prisma.newsletterSubscriber.findUnique({ where: { id } });
  if (!subscriber) return bad("This subscriber has already been removed. Please reload.", 404);
  await prisma.newsletterSubscriber.delete({ where: { id } });
  await audit(session, "NEWSLETTER_REMOVED", `Removed ${subscriber.email} from the newsletter`);
  return NextResponse.json({ ok: true });
}
