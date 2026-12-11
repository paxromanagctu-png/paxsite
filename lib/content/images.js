// Helpers for image fields. Client-safe (no server imports).

const CLOUDINARY_IMAGE = /^https:\/\/res\.cloudinary\.com\/[a-z0-9_-]+\/image\/upload\//i;

/** Only images hosted on Cloudinary are accepted in image fields. */
export function isCloudinaryImageUrl(url) {
  return typeof url === "string" && CLOUDINARY_IMAGE.test(url);
}

/** "images" fields are stored as a JSON array of URLs. Bad data gives []. */
export function parseImageList(value) {
  try {
    const list = JSON.parse(value || "[]");
    return Array.isArray(list) ? list.filter(isCloudinaryImageUrl) : [];
  } catch {
    return [];
  }
}

export function stringifyImageList(list) {
  return JSON.stringify(list);
}

/** Insert a Cloudinary transformation, replacing any existing f_/q_/c_ step. */
function transform(url, step) {
  if (!isCloudinaryImageUrl(url)) return url;
  const [head, tail] = url.split("/image/upload/");
  const parts = tail.split("/");
  if (/^(f_|q_|c_|w_|h_)/.test(parts[0])) parts.shift();
  return `${head}/image/upload/${step}/${parts.join("/")}`;
}

/** Full-size delivery URL that works in every browser (HEIC → JPEG/WebP/AVIF). */
export function deliveryUrl(url) {
  return transform(url, "f_auto,q_auto");
}

/**
 * Full-width banner photo at a given width, never enlarged past the original
 * (c_limit), lightly sharpened because many phone/WhatsApp photos are soft once
 * stretched across a wide screen.
 */
export function bannerUrl(url, width = 1920) {
  return transform(url, `c_limit,w_${width}/e_sharpen:60/f_auto,q_auto:good`);
}

/** srcset for a banner photo, so phones download a smaller file. */
export function bannerSrcSet(url) {
  return [800, 1280, 1920].map((w) => `${bannerUrl(url, w)} ${w}w`).join(", ");
}

/**
 * Photo scaled down to at most `width` pixels wide (never enlarged), in the
 * best format the browser takes. Use with sizedSrcSet so each screen downloads
 * only what it shows. Video URLs are returned unchanged.
 */
export function sizedUrl(url, width) {
  return transform(url, `c_limit,w_${width}/f_auto,q_auto`);
}

/** srcset for sizedUrl. Empty for non-Cloudinary or video URLs. */
export function sizedSrcSet(url, widths = [400, 800, 1200]) {
  if (!isCloudinaryImageUrl(url)) return undefined;
  return widths.map((w) => `${sizedUrl(url, w)} ${w}w`).join(", ");
}

/** Small square thumbnail for picker cards. */
export function thumbnailUrl(url, size = 240) {
  return transform(url, `c_fill,g_auto,w_${size},h_${size},f_auto,q_auto`);
}

/** "50, 100, 200" → [50, 100, 200] (invalid parts are dropped). */
export function parseAmounts(value) {
  return String(value || "")
    .split(",")
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}
