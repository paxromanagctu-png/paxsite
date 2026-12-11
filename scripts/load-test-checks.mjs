// Shared-network checks for sign-in and public forms. LOCAL SERVER ONLY (it sends
// x-forwarded-for to act as different networks, which only a local server trusts).
//   LOADTEST_PASSWORD=<same as load-test-data.mjs> node scripts/load-test-checks.mjs [http://localhost:3003]
// Needs the accounts from scripts/load-test-data.mjs create, and fresh rate limits.
// Point email at a fake mail server first: registrations and contact messages send email.
const BASE = process.argv[2] || "http://localhost:3003";
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASE)) {
  console.error("Refusing: local server only.");
  process.exit(1);
}
const PW = process.env.LOADTEST_PASSWORD;
if (!PW) throw new Error("Set LOADTEST_PASSWORD.");

async function signIn(email, password, ip) {
  const jar = new Map();
  const h = () => ({ "x-forwarded-for": ip, "x-real-ip": ip, Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") });
  const keep = (r) => {
    for (const c of r.headers.getSetCookie()) {
      const [p] = c.split(";");
      const i = p.indexOf("=");
      jar.set(p.slice(0, i), p.slice(i + 1));
    }
  };
  const c = await fetch(BASE + "/api/auth/csrf", { headers: h() });
  keep(c);
  const { csrfToken } = await c.json();
  const r = await fetch(BASE + "/api/auth/callback/credentials", {
    method: "POST",
    redirect: "manual",
    headers: { ...h(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken, email, password, json: "true", redirect: "false" }).toString(),
  });
  keep(r);
  const body = await r.text();
  return { ok: [...jar.keys()].some((k) => k.includes("session-token")), err: decodeURIComponent(body.match(/error=([^&"]+)/)?.[1] || "") };
}
const post = (path, ip, data) =>
  fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": ip, "x-real-ip": ip }, body: JSON.stringify(data) }).then((r) => r.status);
let failures = 0;
const check = (pass, text) => {
  if (!pass) failures++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${text}`);
};

// 1. 50 students on one Wi-Fi, all at once
const a = await Promise.all(Array.from({ length: 50 }, (_, i) => signIn(`student${i + 1}@loadtest.test`, PW, "41.66.200.10")));
check(a.every((x) => x.ok), `50 students sign in at once from one network: ${a.filter((x) => x.ok).length}/50`);

// 2. The per-account guard still works: 5 wrong passwords, then even the right one waits
for (let i = 0; i < 5; i++) await signIn("student7@loadtest.test", "wrong-" + i, `10.9.0.${i + 1}`);
const sixth = await signIn("student7@loadtest.test", PW, "10.9.0.99");
check(!sixth.ok && /Too many/.test(sixth.err), "5 wrong passwords on one account, then the right one is refused for 15 min");

// 3. Guessing across many accounts from one network stops after 100 failures
for (let i = 0; i < 100; i += 10) await Promise.all(Array.from({ length: 10 }, (_, k) => signIn(`nobody${i + k}@loadtest.test`, "guess", "41.66.99.99")));
const after = await signIn("student8@loadtest.test", PW, "41.66.99.99");
check(!after.ok && /Too many/.test(after.err), "100 failed guesses from one network, then that network is paused");
check((await signIn("student8@loadtest.test", PW, "41.66.12.34")).ok, "the same student can still sign in from another network");

// 4. 50 freshers register on one Wi-Fi
const reg = await Promise.all(
  Array.from({ length: 50 }, (_, i) =>
    post("/api/auth/register", "41.66.200.11", { name: `Fresher ${i + 1}`, email: `fresher${i + 1}@loadtest.test`, password: `${PW}x${i}`, studentId: `FR${1000 + i}`, phone: "0240000000", enrolledAt: "2026-09" }),
  ),
);
check(reg.every((s) => s < 300), `50 registrations from one network: ${reg.filter((s) => s < 300).length}/50 accepted`);

// 5. Contact form: 20 per network per hour, then a polite "try later"
const contact = [];
for (let i = 0; i < 21; i++) contact.push(await post("/api/contact", "41.66.200.12", { name: "Load Visitor", email: `c${i}@loadtest.test`, subject: "Test", message: "Automated test message." }));
check(contact.slice(0, 20).every((s) => s === 200) && contact[20] === 429, "contact form: 20 messages from one network accepted, the 21st asked to wait");

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
