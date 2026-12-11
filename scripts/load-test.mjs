// Load test: simulated visitors, students and admins using the site at once.
// Used for docs/LOAD_TEST_REPORT.md. Node 22, no packages.
//   node scripts/load-test.mjs config.json
// config.json: {"name":"…","base":"http://localhost:3003","seconds":60,"rampSeconds":10,
//   "thinkMs":[2000,6000],"mix":{"visitor":30,"student":15,"admin":5},"live":false,"sameNetwork":false}
// Students/admins sign in as student1..50@loadtest.test / admin1..3@loadtest.test with the
// password in LOADTEST_PASSWORD; create those accounts in a LOCAL database only.
// "live": true = public pages only, no forms; use that for the real site.
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const cfg = JSON.parse(readFileSync(process.argv[2], "utf8"));
const BASE = cfg.base;
const LIVE = !!cfg.live;
const PW = LIVE ? "" : (process.env.LOADTEST_PASSWORD || "");

const PUBLIC = ["/", "/announcements", "/about", "/gallery", "/library", "/library/daily-prayers", "/contact", "/support-us", "/about/history", "/about/past-executives", "/register", "/library/confess", "/llms.txt"].filter((p) => !(LIVE && p === "/llms.txt")); // not deployed yet
const STUDENT = ["/portal/student", "/portal/student/payments", "/portal/student/announcements", "/portal/student/profile"];
const ADMIN = ["/portal/admin", "/portal/admin/approvals", "/portal/admin/finance", "/portal/admin/dues", "/portal/admin/audit-log", "/portal/admin/announcements", "/portal/admin/messages", "/portal/admin/donations"];

// ---- metrics ----
const stats = new Map(); // label -> {lat:[], ok, err, codes:{}}
const timeline = []; // per-second buckets
const t0 = Date.now();
function record(label, ms, ok, code) {
  let s = stats.get(label);
  if (!s) stats.set(label, (s = { lat: [], ok: 0, err: 0, codes: {} }));
  s.lat.push(ms);
  ok ? s.ok++ : s.err++;
  s.codes[code] = (s.codes[code] || 0) + 1;
  const sec = Math.floor((Date.now() - t0) / 1000);
  const b = (timeline[sec] ||= { n: 0, err: 0, lat: [] });
  b.n++;
  if (!ok) b.err++;
  b.lat.push(ms);
}
const pct = (arr, p) => {
  if (!arr.length) return 0;
  const a = [...arr].sort((x, y) => x - y);
  return Math.round(a[Math.min(a.length - 1, Math.floor((p / 100) * a.length))]);
};

// ---- one simulated person ----
class User {
  constructor(n, kind, ip) {
    this.n = n; this.kind = kind; this.ip = ip; this.cookies = new Map(); this.seenAssets = new Set();
  }
  headers(extra = {}) {
    const h = { "User-Agent": "PaxLoadTest/1.0", Accept: "text/html,application/json", ...extra };
    if (!LIVE) { h["x-forwarded-for"] = this.ip; h["x-real-ip"] = this.ip; }
    if (this.cookies.size) h.Cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    return h;
  }
  keepCookies(res) {
    for (const c of res.headers.getSetCookie?.() || []) {
      const [pair] = c.split(";");
      const i = pair.indexOf("=");
      this.cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1));
    }
  }
  async req(label, path, { method = "GET", body, type, expect = (s) => s >= 200 && s < 400, readAssets = false } = {}) {
    const start = performance.now();
    let code = "net";
    let ok = false;
    let text = "";
    try {
      const res = await fetch(BASE + path, {
        method, body, redirect: "manual",
        headers: this.headers(type ? { "Content-Type": type } : {}),
        signal: AbortSignal.timeout(30000),
      });
      code = res.status;
      text = await res.text();
      this.keepCookies(res);
      ok = expect(res.status);
    } catch (e) {
      code = e.name === "TimeoutError" ? "timeout" : "net";
    }
    record(label, performance.now() - start, ok, code);
    // A browser fetches the page's JS/CSS once, then has them cached.
    if (ok && readAssets) {
      const assets = [...text.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]).filter((a) => !this.seenAssets.has(a));
      await Promise.all(assets.slice(0, 20).map(async (a) => {
        this.seenAssets.add(a);
        await this.req("static assets (JS/CSS)", a);
      }));
    }
    return { ok, code, text };
  }
  page(path, label) {
    return this.req(label || `page ${path}`, path, { readAssets: true, expect: (s) => s === 200 });
  }
  async login(email) {
    const csrf = await this.req("sign-in (csrf)", "/api/auth/csrf");
    let token = "";
    try { token = JSON.parse(csrf.text).csrfToken; } catch {}
    const form = new URLSearchParams({ csrfToken: token, email, password: PW, json: "true", redirect: "false", callbackUrl: BASE + "/portal" });
    const r = await this.req("sign-in (password check)", "/api/auth/callback/credentials", {
      method: "POST", body: form.toString(), type: "application/x-www-form-urlencoded",
      expect: (s) => s === 200 || s === 302,
    });
    const signedIn = [...this.cookies.keys()].some((k) => k.includes("session-token"));
    record("sign-in succeeded", 0, signedIn, signedIn ? "yes" : (r.text.match(/error=([^&"]+)/)?.[1] ? decodeURIComponent(r.text.match(/error=([^&"]+)/)[1]).slice(0, 60) : `status ${r.code}`));
    return signedIn;
  }
}

const think = () => cfg.thinkMs ? sleep(cfg.thinkMs[0] + Math.random() * (cfg.thinkMs[1] - cfg.thinkMs[0])) : Promise.resolve();
const pick = (a) => a[Math.floor(Math.random() * a.length)];

async function visitor(u, until) {
  while (Date.now() < until) {
    await u.page(pick(PUBLIC));
    await u.req("api /api/auth/session", "/api/auth/session");
    if (!LIVE && Math.random() < 0.03) {
      await u.req("form: newsletter sign-up", "/api/newsletter/subscribe", { method: "POST", type: "application/json", body: JSON.stringify({ email: `v${u.n}-${Date.now()}@loadtest.test` }), expect: (s) => s < 500 });
    }
    if (!LIVE && Math.random() < 0.02) {
      await u.req("form: contact message", "/api/contact", { method: "POST", type: "application/json", body: JSON.stringify({ name: `Load Visitor ${u.n}`, email: `v${u.n}@loadtest.test`, subject: "Load test", message: "This is an automated load-test message. Please ignore." }), expect: (s) => s < 500 });
    }
    await think();
  }
}
async function student(u, until) {
  if (!(await u.login(`student${(u.n % 50) + 1}@loadtest.test`))) return visitor(u, until);
  while (Date.now() < until) {
    await u.page(pick(STUDENT));
    await u.req("api /api/student/dues", "/api/student/dues", { expect: (s) => s === 200 });
    await think();
  }
}
async function admin(u, until) {
  if (!(await u.login(`admin${(u.n % 3) + 1}@loadtest.test`))) return visitor(u, until);
  while (Date.now() < until) {
    await u.page(pick(ADMIN));
    await think();
  }
}

// ---- run ----
const until = Date.now() + cfg.seconds * 1000;
const users = [];
const mix = cfg.mix; // {visitor, student, admin}
let n = 0;
const progress = setInterval(() => {
  const sec = Math.floor((Date.now() - t0) / 1000);
  const recent = timeline.slice(Math.max(0, sec - 10), sec).filter(Boolean);
  const reqs = recent.reduce((a, b) => a + b.n, 0);
  const errs = recent.reduce((a, b) => a + b.err, 0);
  console.log(`${sec}s  ${(reqs / 10).toFixed(1)} req/s  p95 ${pct(recent.flatMap((b) => b.lat), 95)} ms  errors ${errs}`);
}, 10000);
for (const [kind, count] of Object.entries(mix)) {
  for (let i = 0; i < count; i++) {
    const u = new User(n, kind, cfg.sameNetwork ? "41.66.200.10" : `10.${Math.floor(n / 250)}.${n % 250}.${1 + (n % 7)}`);
    n++;
    // Users arrive over the ramp-up time, like people opening the site.
    users.push(sleep(Math.random() * (cfg.rampSeconds || 0) * 1000).then(() => ({ visitor, student, admin })[kind](u, until)));
  }
}
await Promise.all(users);
clearInterval(progress);

const total = [...stats.values()].reduce((a, s) => a + s.ok + s.err, 0);
const rows = [...stats].map(([label, s]) => ({ label, n: s.ok + s.err, err: s.err, p50: pct(s.lat, 50), p95: pct(s.lat, 95), p99: pct(s.lat, 99), max: Math.round(Math.max(...s.lat)), codes: s.codes })).sort((a, b) => b.p95 - a.p95);
const allLat = [...stats].filter(([l]) => l !== "sign-in succeeded").flatMap(([, s]) => s.lat);
const summary = {
  name: cfg.name, users: n, seconds: cfg.seconds, requests: total, rps: +(total / cfg.seconds).toFixed(1),
  errors: rows.reduce((a, r) => a + r.err, 0), p50: pct(allLat, 50), p95: pct(allLat, 95), p99: pct(allLat, 99),
  rows, timeline: timeline.map((b, i) => b && { s: i, n: b.n, err: b.err, p95: pct(b.lat, 95) }).filter(Boolean),
};
writeFileSync(process.argv[2].replace(/\.json$/, ".result.json"), JSON.stringify(summary, null, 1));
console.log(`\n== ${cfg.name}: ${n} users, ${total} requests (${summary.rps}/s), errors ${summary.errors}, p50 ${summary.p50} ms, p95 ${summary.p95} ms, p99 ${summary.p99} ms`);
for (const r of rows) console.log(`${r.label.padEnd(40)} n=${String(r.n).padStart(5)} err=${String(r.err).padStart(4)} p50=${String(r.p50).padStart(5)} p95=${String(r.p95).padStart(5)} p99=${String(r.p99).padStart(5)} max=${String(r.max).padStart(5)}  ${JSON.stringify(r.codes)}`);
