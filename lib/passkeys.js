// Server-only: passkeys for admin two-step sign-in (WebAuthn, via @simplewebauthn).
//
// A passkey is an extra way to give the second step, next to the typed code from
// an authenticator app (lib/twoFactor.js). It can live on the computer itself
// (Windows Hello, Mac Touch ID, Chrome's password manager) or on a phone, which
// the browser offers by showing a QR code. The typed code is always offered too,
// so an admin whose phone or computer can't do passkeys is never stuck.
//
// Passkeys belong to the site's domain: one made on www.paxromanagctu.com works
// there (and on paxromanagctu.com) but not on paxsite-delta.vercel.app, where
// the typed code is used instead.
import crypto from "node:crypto";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/seo";

const CHALLENGE_MINUTES = 5;
export const MAX_PASSKEYS = 10;

/** The domain passkeys are tied to, and the addresses allowed to use them. */
export function passkeyConfig() {
  const site = new URL(SITE_URL);
  const rpID = site.hostname.replace(/^www\./, "");
  const port = site.port ? `:${site.port}` : "";
  const origins = [`${site.protocol}//${rpID}${port}`];
  if (rpID !== "localhost" && !/^\d/.test(rpID)) origins.push(`${site.protocol}//www.${rpID}${port}`);
  return { rpID, origins };
}

async function saveChallenge(challenge, userId = null) {
  const now = new Date();
  await prisma.$transaction([
    prisma.webAuthnChallenge.deleteMany({ where: { expiresAt: { lt: now } } }),
    prisma.webAuthnChallenge.create({ data: { challenge, userId, expiresAt: new Date(now.getTime() + CHALLENGE_MINUTES * 60 * 1000) } }),
  ]);
}

/** Uses up a challenge: true only the first time, within 5 minutes, for the same person. */
async function takeChallenge(challenge, userId = null) {
  const { count } = await prisma.webAuthnChallenge.deleteMany({ where: { challenge, userId, expiresAt: { gt: new Date() } } });
  return count === 1;
}

/** A short name for the device, from the browser's user agent. */
export function deviceName(userAgent = "", transports = []) {
  const ua = String(userAgent);
  if (transports.includes("hybrid")) return "Phone (scanned QR code)";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android phone";
  if (/Macintosh|Mac OS X/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows PC";
  if (/CrOS/.test(ua)) return "Chromebook";
  if (/Linux/.test(ua)) return "Linux computer";
  return "Passkey";
}

// ---- Adding a passkey (signed-in admin) ----

export async function registrationOptions(user) {
  const { rpID } = passkeyConfig();
  const existing = await prisma.passkey.findMany({ where: { userId: user.id }, select: { id: true, transports: true } });
  if (existing.length >= MAX_PASSKEYS) throw new Error(`You already have ${MAX_PASSKEYS} passkeys. Remove one first.`);
  const options = await generateRegistrationOptions({
    rpName: "Pax Romana GCTU",
    rpID,
    userName: user.email,
    userDisplayName: user.name,
    // A stable, private ID for this person (not their email).
    userID: crypto.createHash("sha256").update(`pax-passkey:${user.id}`).digest().subarray(0, 32),
    attestationType: "none",
    // The same device can't be added twice.
    excludeCredentials: existing.map((p) => ({ id: p.id, transports: p.transports })),
    authenticatorSelection: { residentKey: "required", userVerification: "preferred" },
  });
  await saveChallenge(options.challenge, user.id);
  return options;
}

export async function savePasskey(user, response, userAgent) {
  const { rpID, origins } = passkeyConfig();
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: (challenge) => takeChallenge(challenge, user.id),
      expectedOrigin: origins,
      expectedRPID: rpID,
      requireUserVerification: false,
    });
  } catch (err) {
    console.error("[passkeys] setup not verified:", err.message);
    return null;
  }
  if (!verification.verified) return null;
  const { credential, credentialBackedUp } = verification.registrationInfo;
  const transports = credential.transports || response.response?.transports || [];
  return prisma.passkey.create({
    data: {
      id: credential.id,
      userId: user.id,
      publicKey: Buffer.from(credential.publicKey),
      counter: BigInt(credential.counter || 0),
      transports,
      name: deviceName(userAgent, transports),
      backedUp: Boolean(credentialBackedUp),
    },
    select: { id: true, name: true, createdAt: true, lastUsedAt: true, backedUp: true },
  });
}

// ---- Signing in with a passkey ----

/** Options for the sign-in page. Not tied to an account, so they reveal nothing about who has passkeys. */
export async function signInOptions() {
  const { rpID } = passkeyConfig();
  const options = await generateAuthenticationOptions({ rpID, userVerification: "preferred" });
  await saveChallenge(options.challenge, null);
  return { options, rpID };
}

/**
 * Checks a passkey answer for this user (after their password was accepted).
 * Returns the passkey's name, or null if it isn't theirs or doesn't verify.
 */
export async function verifyPasskeySignIn(user, raw) {
  let response;
  try {
    response = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
  if (!response?.id) return null;
  const passkey = await prisma.passkey.findFirst({ where: { id: String(response.id), userId: user.id } });
  if (!passkey) return null;

  const { rpID, origins } = passkeyConfig();
  let verification;
  try {
    verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: (challenge) => takeChallenge(challenge, null),
      expectedOrigin: origins,
      expectedRPID: rpID,
      credential: { id: passkey.id, publicKey: new Uint8Array(passkey.publicKey), counter: Number(passkey.counter), transports: passkey.transports },
      requireUserVerification: false,
    });
  } catch (err) {
    console.error("[passkeys] sign-in not verified:", err.message);
    return null;
  }
  if (!verification.verified) return null;

  await prisma.passkey.update({
    where: { id: passkey.id },
    data: { counter: BigInt(verification.authenticationInfo.newCounter || 0), lastUsedAt: new Date() },
  });
  return passkey.name;
}
