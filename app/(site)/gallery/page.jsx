import { getGalleryMedia } from "@/lib/cloudinary";
import GalleryHero from "@/components/GalleryHero";
import GalleryAlbums from "@/components/GalleryAlbums";

export const metadata = { title: "Gallery" };

export default async function Page() {
  const media = await getGalleryMedia();

  return (
    <>
      <GalleryHero />

      <div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg">
        <GalleryAlbums media={media} />
      </div>
    </>
  );
}