import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function getGalleryMedia(folder = "pax-romana-gallery") {
  const result = await cloudinary.search
    .expression(`folder:${folder}`)
    .sort_by("created_at", "desc")
    .with_field("tags")
    .with_field("context")
    .max_results(100)
    .execute();

  return result.resources.map((r) => ({
    publicId: r.public_id,
    src: r.secure_url,
    resourceType: r.resource_type,
    tags: r.tags || [],
    category: r.tags.find((t) => t.startsWith("category:"))?.replace("category:", "") || "uncategorized",
    title: r.context?.custom?.title || "",
    date: r.context?.custom?.date || "",
  }));
}

export async function deleteGalleryMedia(publicId, resourceType = "image") {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

export default cloudinary;