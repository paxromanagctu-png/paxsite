import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const GALLERY_FOLDER = "pax-romana-gctu/gallery";

// Cloudinary stores the original format, but browsers can't render some of
// them directly (HEIC/HEIF being the big one from iPhones). Inserting
// f_auto,q_auto into the delivery URL tells Cloudinary to transcode to
// whatever format + quality best fits the requesting browser, automatically.
function withAutoFormat(url) {
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

export async function getGalleryMedia(folder = GALLERY_FOLDER) {
  const result = await cloudinary.search
    .expression(`folder:${folder}`)
    .sort_by("created_at", "desc")
    .with_field("tags")
    .with_field("context")
    .max_results(100)
    .execute();

  return result.resources.map((r) => ({
    publicId: r.public_id,
    src: withAutoFormat(r.secure_url),
    resourceType: r.resource_type,
    tags: r.tags || [],
    category: r.tags.find((t) => t.startsWith("category:"))?.replace("category:", "") || "uncategorized",
    caption: r.context?.custom?.caption || "",
    eventName: r.context?.custom?.eventName || "",
  }));
}

export async function deleteGalleryMedia(publicId, resourceType = "image") {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export async function updateGalleryMedia(publicId, resourceType = "image", { category, caption, eventName }) {
  return cloudinary.api.update(publicId, {
    resource_type: resourceType,
    tags: [`category:${category}`],
    context: `caption=${caption}|eventName=${eventName}`,
  });
}

export default cloudinary;