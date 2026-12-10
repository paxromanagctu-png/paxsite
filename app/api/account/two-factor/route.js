import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/records";
import { rateLimit } from "@/lib/rateLimit";
import { logActivity } from "@/lib/activity";
import { sendSystemEmail } from "@/lib/email";
import { consumeSecondFactor, decryptSecret, encryptSecret, newRecoveryCodes, newSecret, otpauthUrl, twoFactorReady, verifyCode } from "@/lib/twoFactor";

const FIELDS = { id: true, name: true, email: true, passwordHash: true, twoFactorSecret: true, twoFactorPending: true, twoFactorEnabledAt: true, twoFactorLastStep: true, twoFactorRecovery: true };
const when = () => new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Accra" });
const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

// GET: is two-step sign-in on for the signed-in admin?
export async function GET() {
  const { session, error } = await requireAdmin();
  if (error) return error;
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { twoFactorEnabledAt: true, twoFactorRecovery: true } });
  return NextResponse.json({ enabled: Boolean(user?.twoFactorEnabledAt), enabledAt: user?.twoFactorEnabledAt, recoveryLeft: user?.twoFactorRecovery.length || 0, ready: twoFactorReady() });
}

// POST { action: "start", password } → QR code to scan
//      { action: "confirm", code }   → turns it on; returns recovery codes (shown once)
//      { action: "disable", password, code }
//      { action: "recovery", password, code } → new recovery codes
export async function POST(request) {
  const { session, error } = await requireAdmin();
  if (error) return error;
  if (!twoFactorReady()) return fail("Two-step sign-in isn't set up on the server yet (TWO_FACTOR_KEY is missing).", 503);

  const limited = await rateLimit(`2fa:${session.user.id}`, 10, 15 * 60);
  if (!limited.ok) return fail("Too many attempts. Please wait a few minutes.", 429);

  const body = await request.json().catch(() => ({}));
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: FIELDS });
  if (!user) return fail("Account not found.", 404);
  const passwordOk = () => bcrypt.compare(String(body.password || ""), user.passwordHash);

  if (body.action === "start") {
    if (user.twoFactorEnabledAt) return fail("Two-step sign-in is already on.");
    if (!(await passwordOk())) return fail("Your password isn't right.");
    const secret = newSecret();
    await prisma.user.update({ where: { id: user.id }, data: { twoFactorPending: encryptSecret(secret) } });
    const uri = otpauthUrl(user.email, secret);
    const qr = await QRCode.toString(uri, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
    return NextResponse.json({ qr, secret: secret.match(/.{1,4}/g).join(" ") });
  }

  if (body.action === "confirm") {
    if (user.twoFactorEnabledAt) return fail("Two-step sign-in is already on.");
    const secret = decryptSecret(user.twoFactorPending);
    if (!secret) return fail("Please start again.");
    const step = verifyCode(secret, body.code);
    if (step === null) return fail("That code isn't right. Check your phone's time is set automatically, and use the newest code.");
    const { codes, hashes } = newRecoveryCodes();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorSecret: user.twoFactorPending,
        twoFactorPending: null,
        twoFactorEnabledAt: new Date(),
        twoFactorLastStep: step,
        twoFactorRecovery: hashes,
        passwordChangedAt: new Date(), // signs out other devices; this one refreshes its session
      },
    });
    await Promise.all([
      logActivity("TWO_FACTOR_ON", `${user.name} turned on two-step sign-in`, user.id),
      sendSystemEmail("twoFactorChanged", user.email, { name: user.name, change: "turned on", date: when() }),
    ]);
    return NextResponse.json({ codes });
  }

  if (body.action === "disable" || body.action === "recovery") {
    if (!user.twoFactorEnabledAt) return fail("Two-step sign-in is off.");
    if (!(await passwordOk())) return fail("Your password isn't right.");
    const used = await consumeSecondFactor(prisma, user, body.code);
    if (!used) return fail("That code isn't right.");

    if (body.action === "disable") {
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorSecret: null, twoFactorPending: null, twoFactorEnabledAt: null, twoFactorLastStep: null, twoFactorRecovery: [], passkeys: { deleteMany: {} } },
      });
      await Promise.all([
        logActivity("TWO_FACTOR_OFF", `${user.name} turned off two-step sign-in`, user.id),
        sendSystemEmail("twoFactorChanged", user.email, { name: user.name, change: "turned off", date: when() }),
      ]);
      return NextResponse.json({ ok: true });
    }

    const { codes, hashes } = newRecoveryCodes();
    await prisma.user.update({ where: { id: user.id }, data: { twoFactorRecovery: hashes } });
    await Promise.all([
      logActivity("RECOVERY_CODES_NEW", `${user.name} made new recovery codes (the old ones stopped working)`, user.id),
      sendSystemEmail("twoFactorChanged", user.email, { name: user.name, change: "given new recovery codes", date: when() }),
    ]);
    return NextResponse.json({ codes });
  }

  return fail("Unknown action.");
}
