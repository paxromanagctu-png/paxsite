import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { signInOptions } from "@/lib/passkeys";

// POST: a one-time challenge for "Use a passkey" on the sign-in page (after the
// password was accepted). It isn't tied to an account; the answer is checked
// against the account in lib/authOptions.js.
export async function POST(request) {
  const limited = await rateLimit(`passkey-ip:${clientIp(request)}`, 30, 15 * 60);
  if (!limited.ok) return NextResponse.json({ error: "Too many attempts. Please wait a few minutes." }, { status: 429 });
  return NextResponse.json(await signInOptions());
}
