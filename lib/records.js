// Server-only helpers for the structured-content APIs (executives, history, patrons).
import { prisma } from "@/lib/prisma";
import { isCloudinaryImageUrl } from "@/lib/content/images";
import { logActivity } from "@/lib/activity";

export { requireAdmin, bad, readJson } from "@/lib/galleryAdmin";

/** Photos must come from this site's Cloudinary account (picked or uploaded in the editor). */
export function isOurPhoto(url) {
  if (!isCloudinaryImageUrl(url)) return false;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  return !cloud || url.startsWith(`https://res.cloudinary.com/${cloud}/`);
}

/**
 * Validate text fields against a spec: { field: { label, max, required } }.
 * Only fields present in `body` are read when `partial` is true (PATCH).
 * Returns { data, errors }. Empty optional fields become null.
 */
export function cleanFields(body, spec, { partial = false } = {}) {
  const data = {};
  const errors = {};
  for (const [field, rule] of Object.entries(spec)) {
    if (partial && !(field in body)) continue;
    const raw = body[field];
    if (raw != null && typeof raw !== "string") {
      errors[field] = `${rule.label} must be text.`;
      continue;
    }
    const value = (raw || "").trim();
    if (rule.photo) {
      if (value && !isOurPhoto(value)) errors[field] = "Choose the photo from the photo library.";
      else data[field] = value || null;
      continue;
    }
    if (!value) {
      if (rule.required) errors[field] = `${rule.label} is required.`;
      else data[field] = null;
      continue;
    }
    if (value.length > rule.max) errors[field] = `${rule.label}: keep it to ${rule.max} characters (currently ${value.length}).`;
    else data[field] = value;
  }
  return { data, errors };
}

/** Never blocks the change it records. */
export function audit(session, action, target) {
  return logActivity(action, target, session?.user?.id || null);
}
