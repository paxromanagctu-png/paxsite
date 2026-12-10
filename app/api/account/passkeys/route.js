import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { rateLimit } from "@/lib/rateLimit";
import { logActivity } from "@/lib/activity";
import { sendSystemEmail } from "@/lib/email";
import { MAX_PASSKEYS, passkeyConfig, registrationOptions, savePasskey } from "@/lib/passkeys";

const LIST = { id: true, name: true, createdAt: true, lastUsedAt: true, backedUp: true };
const when = () => new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Accra" });
const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

// GET: the signed-in admin's passkeys, and the domain they work on.
export async function GET() {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const passkeys = await prisma.passkey.findMany({ where: { userId: session.user.id }, select: LIST, orderBy: { createdAt: "asc" } });
  return NextResponse.json({ passkeys, rpID: passkeyConfig().rpID, max: MAX_PASSKEYS });
}

// POST { action: "options", password } → what the browser needs to make a passkey
//      { action: "save", response }    → checks and saves it
// Only once two-step sign-in (the typed code) is on, so there is always a fallback.
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const limited = await rateLimit(`2fa:${session.user.id}`, 10, 15 * 60);
  if (!limited.ok) return fail("Too many attempts. Please wait a few minutes.", 429);

  const body = await request.json().catch(() => ({}));
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, passwordHash: true, twoFactorEnabledAt: true },
  });
  if (!user) return fail("Account not found.", 404);
  if (!user.twoFactorEnabledAt) return fail("Turn on two-step sign-in with an authenticator app first. Passkeys are added on top of it.");

  if (body.action === "options") {
    if (!(await bcrypt.compare(String(body.password || ""), user.passwordHash))) return fail("Your password isn't right.");
    try {
      return NextResponse.json({ options: await registrationOptions(user) });
    } catch (err) {
      return fail(err.message);
    }
  }

  if (body.action === "save") {
    const saved = await savePasskey(user, body.response, request.headers.get("user-agent"));
    if (!saved) return fail("That passkey couldn't be checked. Please try again.");
    await Promise.all([
      logActivity("PASSKEY_ADDED", `${user.name} added a passkey (${saved.name})`, user.id),
      sendSystemEmail("twoFactorChanged", user.email, { name: user.name, change: `given a new passkey (${saved.name})`, date: when() }),
    ]);
    return NextResponse.json({ passkey: saved });
  }

  return fail("Unknown action.");
}

// DELETE ?id=… : remove one of your passkeys (the typed code keeps working).
export async function DELETE(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const id = new URL(request.url).searchParams.get("id");
  const passkey = id && (await prisma.passkey.findFirst({ where: { id, userId: session.user.id }, select: { id: true, name: true } }));
  if (!passkey) return fail("Passkey not found.", 404);
  await prisma.passkey.delete({ where: { id: passkey.id } });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true } });
  await Promise.all([
    logActivity("PASSKEY_REMOVED", `${user.name} removed a passkey (${passkey.name})`, session.user.id),
    sendSystemEmail("twoFactorChanged", user.email, { name: user.name, change: `changed: a passkey was removed (${passkey.name})`, date: when() }),
  ]);
  return NextResponse.json({ ok: true });
}
