// Validation shared by the editor (live feedback) and the save API (the real gate).
import { allFields } from "./definitions";
import { isCloudinaryImageUrl } from "./images";

function validateImageList(field, value) {
  let list;
  try {
    list = JSON.parse(value);
  } catch {
    return "Invalid photo list.";
  }
  if (!Array.isArray(list)) return "Invalid photo list.";
  if (list.some((u) => !isCloudinaryImageUrl(u))) return "Choose photos from the media library only.";
  if (new Set(list).size !== list.length) return "The same photo is chosen twice.";
  const min = field.optional ? 0 : field.min ?? 1;
  if (list.length < min) return `Choose at least ${min} photo${min === 1 ? "" : "s"}.`;
  if (field.max && list.length > field.max) return `Choose at most ${field.max} photos.`;
  return null;
}

/**
 * Check one field's value. Returns an error message, or null when valid.
 */
export function validateField(field, value) {
  if (typeof value !== "string") return "Must be text.";

  if (field.type === "image") {
    if (value === "") return field.optional ? null : "Choose a photo.";
    return isCloudinaryImageUrl(value) ? null : "Choose a photo from the media library.";
  }
  if (field.type === "images") return validateImageList(field, value);

  if (field.type === "amounts") {
    const parts = value.split(",").map((x) => x.trim()).filter(Boolean);
    if (parts.length < 1 || parts.length > (field.max || 6)) return `Enter between 1 and ${field.max || 6} amounts, separated by commas.`;
    if (parts.some((x) => !/^\d{1,6}$/.test(x) || Number(x) < 1)) return "Use whole numbers only, e.g. 50, 100, 200.";
    return null;
  }

  if (field.type === "url") {
    const v = value.trim();
    if (v === "") return field.optional ? null : "Enter a link.";
    if (/\s/.test(v)) return "Links cannot contain spaces.";
    if (!/^(https:\/\/[^/]+\.[^/]+|\/(?!\/)|#)/i.test(v)) {
      return "Start with https:// (another website), / (a page on this site) or # (a section on this page).";
    }
    if (v.length > (field.maxLength || 300)) return `Keep it to ${field.maxLength || 300} characters.`;
    return null;
  }

  if (!field.optional && value.trim() === "") return "This field cannot be empty.";
  if (field.maxLength && value.length > field.maxLength) {
    return `Keep it to ${field.maxLength} characters (currently ${value.length}).`;
  }
  return null;
}

/**
 * Validate a full set of submitted values against a page definition.
 * Returns { errors, upserts, deletes }:
 *  - errors:  { [key]: message } — non-empty means nothing should be saved
 *  - upserts: { [key]: value } for values that differ from the default
 *  - deletes: [key] for values equal to the default (the override is removed)
 * Unknown keys are reported as errors.
 */
export function validateContent(definition, values) {
  const errors = {};
  const upserts = {};
  const deletes = [];

  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return { errors: { _form: "Invalid request." }, upserts, deletes };
  }

  const fields = allFields(definition);
  const known = new Set(fields.map((f) => f.key));

  for (const key of Object.keys(values)) {
    if (!known.has(key)) errors[key] = "Unknown field.";
  }

  for (const field of fields) {
    if (!(field.key in values)) continue;
    const value = values[field.key];
    const error = validateField(field, value);
    if (error) {
      errors[field.key] = error;
      continue;
    }
    if (value === field.default) deletes.push(field.key);
    else upserts[field.key] = value;
  }

  return { errors, upserts, deletes };
}
