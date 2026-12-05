// Server-only: albums, photos and categories for the public Gallery page.
import { getPublicGallery } from "@/lib/gallery";

export default async function loadGalleryData() {
  return getPublicGallery().catch((err) => {
    console.error("[gallery] data:", err.message);
    return { photos: [], albums: [], categories: [] };
  });
}
