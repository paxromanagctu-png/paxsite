// Server-only: signed newsletter unsubscribe links. The link carries the subscriber's
// id and a signature, so it can't be guessed or altered — no email address in the URL.
import crypto from "node:crypto";
import { siteUrl } from "@/lib/email";

function sign(id) {
  return crypto.createHmac("sha256", process.env.NEXTAUTH_SECRET || "dev-secret").update(`unsubscribe:${id}`).digest("base64url").slice(0, 32);
}

export function unsubscribeUrl(subscriberId) {
  return `${siteUrl()}/unsubscribe?s=${encodeURIComponent(subscriberId)}&t=${sign(subscriberId)}`;
}

export function validUnsubscribe(id, token) {
  if (typeof id !== "string" || typeof token !== "string" || !id || token.length !== 32) return false;
  const a = Buffer.from(sign(id));
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
