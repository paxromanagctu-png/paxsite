// Server-only: invitations to become an admin. Like password reset links, only a
// SHA-256 hash of the token is stored, so a database leak can't be used to join.
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

export const INVITE_DAYS = 7;

const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

/** Creates an invite (replacing any earlier pending one for the email) and returns its link token. */
export async function createAdminInvite({ email, name, invitedById }) {
  const token = crypto.randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.adminInvite.deleteMany({ where: { email, acceptedAt: null } }),
    prisma.adminInvite.create({
      data: { email, name, codeHash: hash(token), invitedById, expiresAt: new Date(Date.now() + INVITE_DAYS * 86400000) },
    }),
  ]);
  return token;
}

/** The pending, unexpired invite for a token (with the existing account for its email, if any), or null. */
export async function inviteForToken(token) {
  if (typeof token !== "string" || token.length < 40 || token.length > 60) return null;
  const invite = await prisma.adminInvite.findFirst({
    where: { codeHash: hash(token), acceptedAt: null, expiresAt: { gt: new Date() } },
    include: { invitedBy: { select: { name: true } } },
  });
  if (!invite) return null;
  const existing = await prisma.user.findUnique({ where: { email: invite.email }, select: { id: true, name: true, role: true, passwordHash: true } });
  return { invite, existing };
}
