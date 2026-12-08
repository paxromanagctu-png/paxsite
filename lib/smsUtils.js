// Pure logic only, no env vars or network calls — safe to import into
// client components (unlike lib/arkesel.js, which talks to the Arkesel API).
export function estimateSmsSegments(message) {
  const isGsm7 = /^[\x00-\x7F]*$/.test(message);
  const singleLimit = isGsm7 ? 160 : 70;
  const multiLimit = isGsm7 ? 153 : 67;
  if (message.length <= singleLimit) return 1;
  return Math.ceil(message.length / multiLimit);
}

import { normalisePhone } from "@/lib/phone";

// Who a message goes to: any mix of these (ALL picks every one). PUBLIC posts it on the
// public website; the others are people. Email reaches students, exco and newsletter
// subscribers; SMS reaches students and exco (only accounts have phone numbers).
// Keep in step with lib/announcementSend.js (GROUP_WHERE).
export const AUDIENCE = {
  STUDENTS: { label: "Students", hint: "Approved students. They also see it when signed in.", email: true, sms: true },
  EXCO: { label: "Exco", hint: "Admins", email: true, sms: true },
  NEWSLETTER: { label: "Newsletter", hint: "Newsletter subscribers (email only)", email: true, sms: false },
  PUBLIC: { label: "Public", hint: "Posted on the public website (announcements and events pages)", website: true },
};
export const PEOPLE = ["STUDENTS", "EXCO", "NEWSLETTER"];

/** The valid people-groups in a list, for a channel ("email" or "sms"). */
export function groupsFor(list, channel) {
  const set = new Set(Array.isArray(list) ? list : String(list || "").split(",").filter(Boolean));
  return PEOPLE.filter((g) => set.has(g) && AUDIENCE[g][channel]);
}

/** "students + exco" */
export function groupLabel(groups) {
  return groups.map((g) => AUDIENCE[g]?.label.toLowerCase()).filter(Boolean).join(" + ");
}

/** Where a message shows on the website, from the groups chosen. */
export function websiteAudience(list) {
  const set = new Set(list);
  if (set.has("PUBLIC")) return set.has("STUDENTS") ? "PUBLIC" : "PUBLIC_ONLY";
  return "STUDENTS";
}

// People outside the platform added to one send.
export const MAX_EXTRA = 50;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Splits what the admin typed (commas, spaces or new lines between) into
 * { valid, invalid }. Emails are lower-cased; phone numbers become +233…
 * Accepts an array too (the API receives arrays).
 */
export function parseExtras(input, kind) {
  const parts = (Array.isArray(input) ? input : String(input || "").split(kind === "email" ? /[\s,;]+/ : /[,;\n]+/))
    .map((x) => String(x ?? "").trim())
    .filter(Boolean);
  const valid = [];
  const invalid = [];
  for (const raw of parts) {
    const v = kind === "email" ? (EMAIL_RE.test(raw) && raw.length <= 254 ? raw.toLowerCase() : null) : normalisePhone(raw);
    if (v) valid.includes(v) || valid.push(v);
    else invalid.push(raw);
  }
  return { valid, invalid };
}

/**
 * The text of an announcement's SMS: its title in capitals ending with ":", the SMS text
 * (or the body), then one line per link, "Label: link" (phones make links tappable, and
 * many show a preview picture of the page). Each link goes as the site's short link when
 * that is shorter: paxromanagctu.com/l/<code>.
 */
export function smsMessage({ title = "", smsBody = "", body = "", links = [] }) {
  const text = (smsBody || body || "").trim();
  const heading = smsTitle(title);
  const linkLines = (links || [])
    .filter((l) => l?.url)
    .map((l) => `${l.label?.trim() ? `${l.label.trim()}: ` : ""}${smsLink(l.url, l.code)}`);
  return [heading, text, ...linkLines].filter(Boolean).join("\n");
}

/** The site's address without https:// (phones still make it a link), for short links. */
export function shortHost() {
  const raw = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : process.env.NEXTAUTH_URL) ||
    ""
  ).trim();
  return raw.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/** The link as it appears in an SMS: the short link if it is shorter, else the link itself. */
export function smsLink(link, linkCode) {
  const full = (link || "").trim();
  if (!full) return "";
  const host = shortHost();
  const short = linkCode && host ? `${host}/l/${linkCode}` : "";
  return short && short.length < full.length ? short : full;
}

/** "Choir practice" -> "CHOIR PRACTICE:" (any colon or full stop already at the end is replaced). */
export function smsTitle(title = "") {
  const t = (title || "").trim().replace(/[\s:.]+$/, "").toUpperCase();
  return t ? `${t}:` : "";
}
