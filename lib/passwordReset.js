// Server-only: one-time password reset links. Only a SHA-256 hash of the token is
// stored, so a database leak can't be used to reset anyone's password.
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

export const RESET_MINUTES = 60;

const hash = (token) => crypto.createHash("sha256").update(token).digest("hex");

export async function createResetToken(userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { userId } }),
    prisma.verificationToken.create({ data: { userId, code: hash(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000) } }),
  ]);
  return token;
}

/** The user the (unexpired) token belongs to, or null. */
export async function userForResetToken(token) {
  if (typeof token !== "string" || token.length < 40 || token.length > 60) return null;
  const row = await prisma.verificationToken.findFirst({
    where: { code: hash(token), expiresAt: { gt: new Date() } },
    include: { user: { select: { id: true, name: true, email: true, status: true, role: true } } },
  });
  return row?.user || null;
}
