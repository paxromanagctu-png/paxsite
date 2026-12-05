// Server-only: used by the portal layouts so a login closed since sign-in
// (membership ended, account no longer approved) stops at the next page load.
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

// `role`: the role this part of the portal is for. If the account's role has changed
// since sign-in (admin access given or removed), they sign in again.
export async function requireOpenLogin(role) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (session.closed) redirect("/login?again=1");
  const user = await prisma.user
    .findUnique({ where: { id: session.user.id }, select: { status: true, role: true, membershipEndsAt: true } })
    .catch(() => undefined);
  if (user === undefined) return session; // database hiccup: don't lock people out
  const ended = !user || user.status !== "APPROVED" || (user.role === "STUDENT" && user.membershipEndsAt && user.membershipEndsAt <= new Date());
  if (ended) redirect("/login?ended=1");
  if (role && user.role !== role) redirect("/login?again=1");
  return session;
}
