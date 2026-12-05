// Server-only: two-step sign-in with an authenticator app (TOTP, RFC 6238:
// 6 digits, 30-second steps, SHA-1, which is what Google Authenticator, Microsoft
// Authenticator, Authy and 1Password expect).
// The secret is stored encrypted (AES-256-GCM) with TWO_FACTOR_KEY, so a database
// leak alone can't be used to generate codes. Recovery codes are stored as SHA-256 hashes.
import crypto from "node:crypto";

const STEP = 30;
const DIGITS = 6;
const ISSUER = "Pax Romana GCTU";
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(text) {
  const clean = String(text).toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    value = (value << 5) | B32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

function hotp(secret, counter) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", secret).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** DIGITS).padStart(DIGITS, "0");
}

export const newSecret = () => base32Encode(crypto.randomBytes(20));

/** The 6-digit code for a base32 secret at a time (for tests). */
export const codeAt = (secretB32, time = Date.now()) => hotp(base32Decode(secretB32), Math.floor(time / 1000 / STEP));

/**
 * Checks a 6-digit code, allowing one step either side for clock drift.
 * Returns the step it matched (store it as lastStep), or null. Codes at or before
 * `lastStep` are refused, so a code seen over someone's shoulder can't be reused.
 */
export function verifyCode(secretB32, code, lastStep = null, time = Date.now()) {
  const clean = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return null;
  const secret = base32Decode(secretB32);
  const now = Math.floor(time / 1000 / STEP);
  for (const step of [now - 1, now, now + 1]) {
    if (lastStep !== null && step <= lastStep) continue;
    if (crypto.timingSafeEqual(Buffer.from(hotp(secret, step)), Buffer.from(clean))) return step;
  }
  return null;
}

export const otpauthUrl = (email, secretB32) =>
  `otpauth://totp/${encodeURIComponent(`${ISSUER}:${email}`)}?secret=${secretB32}&issuer=${encodeURIComponent(ISSUER)}&algorithm=SHA1&digits=${DIGITS}&period=${STEP}`;

// --- Encryption of the stored secret -------------------------------------------------

function key() {
  const raw = process.env.TWO_FACTOR_KEY;
  if (raw && raw.length >= 32) return crypto.createHash("sha256").update(raw).digest();
  if (process.env.NODE_ENV === "production") throw new Error("TWO_FACTOR_KEY is not set (at least 32 characters).");
  // Local development only.
  return crypto.createHash("sha256").update(`dev-two-factor:${process.env.NEXTAUTH_SECRET || "local"}`).digest();
}

export const twoFactorReady = () => Boolean(process.env.TWO_FACTOR_KEY && process.env.TWO_FACTOR_KEY.length >= 32) || process.env.NODE_ENV !== "production";

export function encryptSecret(secretB32) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(secretB32, "utf8"), cipher.final()]);
  return `v1.${iv.toString("base64url")}.${data.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}`;
}

export function decryptSecret(stored) {
  const [v, iv, data, tag] = String(stored || "").split(".");
  if (v !== "v1" || !iv || !data || !tag) return null;
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

// --- Recovery codes -----------------------------------------------------------------

const hashCode = (c) => crypto.createHash("sha256").update(String(c).toUpperCase().replace(/[^A-Z0-9]/g, "")).digest("hex");

/** 10 one-time codes like "K7QX-M2PA". Returns { codes (show once), hashes (store) }. */
export function newRecoveryCodes(n = 10) {
  const codes = Array.from({ length: n }, () => {
    const s = base32Encode(crypto.randomBytes(5)).slice(0, 8);
    return `${s.slice(0, 4)}-${s.slice(4)}`;
  });
  return { codes, hashes: codes.map(hashCode) };
}

/** The remaining hashes if `code` is one of them (it's used up), or null. */
export function useRecoveryCode(hashes, code) {
  const clean = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (clean.length !== 8) return null;
  const h = hashCode(clean);
  const match = hashes.find((x) => crypto.timingSafeEqual(Buffer.from(x), Buffer.from(h)));
  return match ? hashes.filter((x) => x !== match) : null;
}

// --- Using a code at sign-in or to change settings ------------------------------------

/**
 * Checks a sign-in code for a user with two-step sign-in on: a 6-digit app code or
 * an unused recovery code. Uses it up (atomically, so two requests can't both use
 * the same code). Returns "code" | "recovery" | null.
 * user: { id, twoFactorSecret, twoFactorLastStep, twoFactorRecovery }
 */
export async function consumeSecondFactor(prisma, user, code) {
  const secret = decryptSecret(user.twoFactorSecret);
  if (!secret) return null;
  const step = verifyCode(secret, code, user.twoFactorLastStep ?? null);
  if (step !== null) {
    const { count } = await prisma.user.updateMany({
      where: { id: user.id, OR: [{ twoFactorLastStep: null }, { twoFactorLastStep: { lt: step } }] },
      data: { twoFactorLastStep: step },
    });
    return count ? "code" : null;
  }
  const left = useRecoveryCode(user.twoFactorRecovery || [], code);
  if (left) {
    const { count } = await prisma.user.updateMany({
      where: { id: user.id, twoFactorRecovery: { equals: user.twoFactorRecovery } },
      data: { twoFactorRecovery: left },
    });
    return count ? "recovery" : null;
  }
  return null;
}
