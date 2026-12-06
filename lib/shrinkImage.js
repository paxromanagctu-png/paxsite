// Browser-only: makes a photo small enough to upload before it is sent.
// The hosting (Vercel) accepts at most 4.5 MB per request, and the site never shows
// photos wider than about 1,000 px, so a large original (even 40+ MB) is resized on
// the person's device to at most MAX_SIDE px and re-saved as a JPEG of about 1-2 MB.
// Re-saving also drops the photo's hidden details (EXIF), including any GPS location.
// iPhone HEIC photos: only Safari can read them, so elsewhere a HEIC decoder (heic-to,
// about 3 MB) is downloaded the first time one is chosen, and the photo becomes a JPEG.

export const UPLOAD_LIMIT = 4 * 1024 * 1024; // the server's limit per file
const MAX_SIDE = 2400; // longest side after shrinking, in px
const TARGET = 3 * 1024 * 1024; // aim well under the limit
const LEAVE_ALONE = 1.5 * 1024 * 1024; // small enough already: upload as it is

const looksHeic = (file) => /^image\/hei[cf]/.test(file.type) || /\.(heic|heif)$/i.test(file.name || "");

/** HEIC/HEIF photos in browsers that can't read them: decode with libheif (loaded only when needed). */
async function decodeHeic(file) {
  try {
    const { heicTo } = await import("heic-to/csp"); // the build that works under the site's security policy
    return await heicTo({ blob: file, type: "bitmap" });
  } catch {
    return null;
  }
}

/** Decodes the photo the right way up. Null when it can't be read at all. */
async function decode(file) {
  const image = await decodeNative(file);
  return image || (looksHeic(file) ? decodeHeic(file) : null);
}

async function decodeNative(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to <img>, which some browsers decode more formats with
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Returns a file that fits under the upload limit when it can: photos are resized
 * and re-saved; videos, GIFs (which may be animated) and photos the browser can't
 * read are returned unchanged. Never throws.
 */
export async function shrinkImage(file) {
  try {
    if (!file?.type?.startsWith("image/") && !looksHeic(file || {})) return file;
    if (file.type === "image/gif") return file;

    const image = await decode(file);
    if (!image) return file;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    if (!width || !height) return file;
    // HEIC is always converted, so every browser can show the result.
    if (file.size <= LEAVE_ALONE && Math.max(width, height) <= MAX_SIDE && !looksHeic(file)) return file;

    // Keep see-through PNG/WebP images see-through by saving them as WebP where the browser can.
    const transparent = file.type === "image/png" || file.type === "image/webp";
    let side = MAX_SIDE;
    let quality = 0.85;
    let blob = null;
    for (let attempt = 0; attempt < 6; attempt++) {
      const scale = Math.min(1, side / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      if (!transparent) {
        ctx.fillStyle = "#ffffff"; // JPEG has no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      blob = transparent ? await toBlob(canvas, "image/webp", quality) : null;
      if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, transparent ? "image/png" : "image/jpeg", quality);
      canvas.width = canvas.height = 0; // free the memory straight away (matters on phones)
      if (!blob) return file;
      if (blob.size <= TARGET) break;
      // Still too big: a little smaller and a little more compressed each time.
      side = Math.round(side * 0.8);
      quality = Math.max(0.6, quality - 0.07);
    }
    image.close?.();

    // Re-saving a small, already-compressed photo can make it bigger: keep the original then.
    if (!blob || (blob.size >= file.size && !looksHeic(file))) return file;
    return asFile(blob, file);
  } catch {
    return file;
  }
}

function asFile(blob, original) {
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  const name = `${(original.name || "photo").replace(/\.[^.]+$/, "")}.${ext}`;
  return new File([blob], name, { type: blob.type, lastModified: original.lastModified || Date.now() });
}
