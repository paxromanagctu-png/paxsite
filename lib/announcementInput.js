// Checks announcement fields from the admin form. `partial` allows updates of some fields.
import { EMAIL_DESIGNS } from "@/lib/emailTemplates";

const AUDIENCES = ["PUBLIC", "PUBLIC_ONLY", "STUDENTS"];
const CATEGORIES = ["EVENT", "RETREAT", "MEETING", "GENERAL"];
const STATUSES = ["DRAFT", "PUBLISHED"];

/** Returns { data } or { error }. */
export function announcementInput(body, { partial = false } = {}) {
  const b = body && typeof body === "object" ? body : {};
  const data = {};
  const has = (k) => k in b && b[k] !== undefined;
  const text = (k, max, required) => {
    if (!has(k)) return required && !partial ? `${k === "title" ? "A title" : "The announcement text"} is required.` : "";
    const v = typeof b[k] === "string" ? b[k].trim() : "";
    if (required && !v) return `${k === "title" ? "A title" : "The announcement text"} is required.`;
    if (v.length > max) return `Keep the ${k} to ${max} characters.`;
    data[k] = v;
    return "";
  };
  const problem =
    text("title", 200, true) ||
    text("body", 10000, true) ||
    (has("smsBody") && b.smsBody !== null && (typeof b.smsBody !== "string" || b.smsBody.length > 480) ? "Keep the SMS to 480 characters." : "") ||
    (has("audience") && !AUDIENCES.includes(b.audience) ? "Choose who it's for." : "") ||
    (has("category") && !CATEGORIES.includes(b.category) ? "Choose a category." : "") ||
    (has("status") && !STATUSES.includes(b.status) ? "Invalid status." : "") ||
    (has("emailDesign") && !Object.hasOwn(EMAIL_DESIGNS, b.emailDesign) ? "Choose an email design." : "");
  if (problem) return { error: problem };
  if (has("smsBody")) data.smsBody = b.smsBody?.trim() || null;
  for (const k of ["audience", "category", "status", "emailDesign"]) if (has(k)) data[k] = b[k];
  if (has("isUrgent")) data.isUrgent = Boolean(b.isUrgent);
  if (!partial) {
    data.audience ??= "PUBLIC";
    data.category ??= "GENERAL";
    data.status ??= "DRAFT";
    data.emailDesign ??= "classic";
    data.smsBody ??= null;
  }
  return { data };
}
