import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";
import { rateLimit, clearRateLimit, isRateLimited } from "@/lib/rateLimit";
import { logActivity } from "@/lib/activity";
import { consumeSecondFactor } from "@/lib/twoFactor";
import { verifyPasskeySignIn } from "@/lib/passkeys";

// Sent back when the password is right but the account needs its two-step code;
// the login form then asks for it (LoginForm.jsx). NEEDS_CODE + ":passkey" means
// the account also has a passkey, so the form offers that button too.
export const NEEDS_CODE = "TWO_STEP_CODE_NEEDED";

// Sign-in limits: per account and per network, over 15 minutes.
const MAX_PER_ACCOUNT = 5; // attempts on one account (cleared by a successful sign-in): stops password guessing
// Failed attempts from one network. Only failures count: many students share one
// public address (campus Wi-Fi, MTN and other mobile networks), and a load test
// showed that counting every sign-in locked out the 31st student at a meeting.
const MAX_FAILED_PER_IP = 100;
const WINDOW = 15 * 60;
const WRONG = "Email or password is incorrect.";

function ipOf(req) {
  const h = req?.headers || {};
  const get = (k) => (typeof h.get === "function" ? h.get(k) : h[k]);
  return get("x-real-ip") || String(get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}

// A student whose membership has ended (or whose end date has passed before the
// daily job closed it) can no longer use their login.
function membershipEnded(user) {
  return user.status === "ALUMNI" || (user.role === "STUDENT" && user.membershipEndsAt && user.membershipEndsAt <= new Date());
}

async function closedMessage() {
  const c = await getPageContent("member-messages").catch(() => null);
  return c?.["member-messages.portal.closed"] || "Your student membership has ended, so this login is now closed.";
}

const RECHECK_MS = 10 * 60 * 1000;

export const authOptions = {
  // Sessions last a week; a password change signs out every other device (see jwt below).
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        code: { label: "Two-step code", type: "text" },
        passkey: { label: "Passkey answer", type: "text" },
      },
      async authorize(credentials, req) {
        const email = String(credentials?.email || "").trim().toLowerCase();
        const password = String(credentials?.password || "");
        if (!email || !password) throw new Error("Email and password are required.");

        const ip = ipOf(req);
        const tooMany = (seconds) => {
          const minutes = Math.ceil(seconds / 60);
          return new Error(`Too many attempts. Please wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again, or reset your password.`);
        };
        // The network check only looks; failures are counted in failed() below.
        const [perAccount, network] = await Promise.all([rateLimit(`signin:${email}`, MAX_PER_ACCOUNT, WINDOW), isRateLimited(`signin-ip:${ip}`, MAX_FAILED_PER_IP)]);
        if (!perAccount.ok) {
          // Record it once, when the limit is first reached.
          if (perAccount.count === MAX_PER_ACCOUNT + 1) logActivity("SIGN_IN_LOCKED", `Too many failed sign-ins for ${email}; paused for ${Math.ceil(perAccount.retryAfter / 60)} min`);
          throw tooMany(perAccount.retryAfter);
        }
        if (network.limited) throw tooMany(network.retryAfter);
        // A wrong password or code from this network.
        const failed = async () => {
          const r = await rateLimit(`signin-ip:${ip}`, MAX_FAILED_PER_IP, WINDOW);
          if (r.count === MAX_FAILED_PER_IP) logActivity("SIGN_IN_LOCKED", `Too many failed sign-ins from network ${ip}; paused for ${Math.ceil(r.retryAfter / 60)} min`);
        };

        const user = await prisma.user.findUnique({ where: { email } });
        // Same message for an unknown email and a wrong password, so nobody can check who has an account.
        // (The hash comparison still runs for unknown emails, so the timing doesn't tell either.)
        const isValid = await bcrypt.compare(password, user?.passwordHash || "$2a$10$CwTycUXWue0Thq9StjUM0uJ8DPLKXt1FYlwYpQW2G3cAwjKoh2WZe");
        if (!user || !isValid) {
          await failed();
          if (user?.role === "ADMIN") logActivity("SIGN_IN_FAILED", `Wrong password for admin ${user.email} from ${ip}`, user.id);
          throw new Error(WRONG);
        }

        if (membershipEnded(user)) {
          throw new Error(await closedMessage());
        }
        if (user.status === "REJECTED") {
          throw new Error("This registration wasn't approved. Please contact an exco member.");
        }
        if (user.status !== "APPROVED") {
          throw new Error("Your account is still waiting for approval. We'll email you as soon as it's approved.");
        }

        // Two-step sign-in: the password alone isn't enough. Either a passkey or
        // the typed code (authenticator app, or a recovery code).
        let how = "";
        if (user.twoFactorEnabledAt) {
          const passkey = String(credentials?.passkey || "");
          const code = String(credentials?.code || "").trim();
          if (passkey) {
            const name = await verifyPasskeySignIn(user, passkey);
            if (!name) {
              await failed();
              logActivity("SIGN_IN_FAILED", `Passkey not accepted for ${user.email} from ${ip}`, user.id);
              throw new Error("That passkey didn't work. Try again, or type the code from your authenticator app.");
            }
            how = ` with a passkey (${name})`;
          } else {
            if (!code) {
              const hasPasskey = (await prisma.passkey.count({ where: { userId: user.id } })) > 0;
              throw new Error(hasPasskey ? `${NEEDS_CODE}:passkey` : NEEDS_CODE);
            }
            const used = await consumeSecondFactor(prisma, user, code);
            if (!used) {
              await failed();
              logActivity("SIGN_IN_FAILED", `Wrong two-step code for ${user.email} from ${ip}`, user.id);
              throw new Error("That code isn't right. Use the newest code from your authenticator app, or a recovery code.");
            }
            if (used === "recovery") {
              logActivity("RECOVERY_CODE_USED", `${user.name} signed in with a recovery code from ${ip} (${user.twoFactorRecovery.length - 1} left)`, user.id);
            }
          }
        }

        await clearRateLimit(`signin:${email}`);
        if (user.role === "ADMIN") logActivity("SIGNED_IN", `${user.name} signed in from ${ip}${how}`, user.id);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.checkedAt = Date.now();
        token.signedInAt = Date.now();
        return token;
      }
      // This device just changed the password: keep it signed in (other devices are signed out).
      if (trigger === "update" && token.id && !token.closed) {
        const fresh = await prisma.user.findUnique({ where: { id: token.id }, select: { passwordChangedAt: true } }).catch(() => null);
        if (fresh?.passwordChangedAt && Date.now() - fresh.passwordChangedAt.getTime() < 5 * 60 * 1000) token.signedInAt = Date.now();
        return token;
      }
      // Re-check now and then so a login that has been closed stops working
      // without waiting for the session to expire. Admin sessions are checked on
      // every request, so removing someone's admin access takes effect at once.
      const recheckAfter = token.role === "ADMIN" ? 0 : RECHECK_MS;
      if (token.id && !token.closed && Date.now() - (token.checkedAt || 0) >= recheckAfter) {
        const current = await prisma.user
          .findUnique({ where: { id: token.id }, select: { status: true, role: true, membershipEndsAt: true, passwordChangedAt: true } })
          .catch(() => undefined);
        if (current !== undefined) {
          token.checkedAt = Date.now();
          if (!current || current.status !== "APPROVED" || membershipEnded(current)) token.closed = true;
          // Password changed after this session started (allowing a minute for the device that changed it).
          else if (current.passwordChangedAt && current.passwordChangedAt.getTime() > (token.signedInAt || 0) + 60 * 1000) token.closed = "signin";
          // Role changed (admin access given or removed): sign in again with the new role.
          else if (current.role !== token.role) token.closed = "signin";
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      // A closed session has no role, so every admin/student check refuses it.
      session.user.role = token.closed ? null : token.role;
      if (token.closed) session.closed = true;
      return session;
    },
  },
};