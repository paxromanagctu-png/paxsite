// Server-only: what an uploaded file really is, read from its first bytes. The
// browser's `file.type` is whatever the sender says, so it's never trusted on its own.
// SVG is never accepted: it can carry scripts.

const startsWith = (buf, bytes, offset = 0) => bytes.every((b, i) => buf[offset + i] === b);
const ascii = (buf, from, to) => buf.subarray(from, to).toString("latin1");

/** "image" | "video" | null, plus a short name for messages. */
export function sniffFile(buf) {
  if (!buf || buf.length < 12) return null;
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return { kind: "image", name: "jpeg" };
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kind: "image", name: "png" };
  if (ascii(buf, 0, 6) === "GIF87a" || ascii(buf, 0, 6) === "GIF89a") return { kind: "image", name: "gif" };
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WEBP") return { kind: "image", name: "webp" };
  if (startsWith(buf, [0x1a, 0x45, 0xdf, 0xa3])) return { kind: "video", name: "webm" };
  // ISO base media (HEIC/HEIF/AVIF photos, MP4/MOV videos): "ftyp" then a brand.
  if (ascii(buf, 4, 8) === "ftyp") {
    const brand = ascii(buf, 8, 12);
    if (["heic", "heix", "hevc", "heim", "heis", "mif1", "msf1"].includes(brand)) return { kind: "image", name: "heic" };
    if (["avif", "avis"].includes(brand)) return { kind: "image", name: "avif" };
    if (["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V ", "qt  ", "3gp4", "3gp5", "dash"].includes(brand)) return { kind: "video", name: "mp4" };
  }
  return null;
}

/** Reads the upload and checks it. Returns { buffer, kind } or { error }. */
export async function checkUpload(file, { allow = ["image"], maxBytes = 4 * 1024 * 1024 } = {}) {
  if (!file || typeof file === "string") return { error: "No file provided." };
  if (file.size > maxBytes) return { error: `The file is larger than ${Math.round(maxBytes / 1024 / 1024)} MB.`, status: 413 };
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = sniffFile(buffer);
  if (!type || !allow.includes(type.kind)) {
    return { error: allow.includes("video") ? "Please upload a photo (JPEG, PNG, WebP, GIF, HEIC) or a video (MP4, MOV, WebM)." : "Please upload a photo (JPEG, PNG, WebP, GIF or HEIC).", status: 415 };
  }
  return { buffer, kind: type.kind, mime: { jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", heic: "image/heic", avif: "image/avif", webm: "video/webm", mp4: "video/mp4" }[type.name] };
}

export const TOO_LARGE = "The file is too large or the upload was interrupted. Please choose a smaller file (under 4 MB) and try again.";

/**
 * The upload form, or null when it can't be read. Very large uploads are cut short
 * before they reach the route (Next.js and Vercel limit request bodies), and reading
 * a cut-short form throws.
 */
export async function readUploadForm(request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > 8 * 1024 * 1024) return null;
  try {
    return await request.formData();
  } catch {
    return null;
  }
}
