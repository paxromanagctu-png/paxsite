import Link from "next/link";
import { getGalleryMedia } from "@/lib/cloudinary";
import GalleryGrid from "@/components/GalleryGrid";

export const metadata = { title: "Gallery" };

export default async function Page() {
  const media = await getGalleryMedia();

  return (
    <div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg">
      <section className="mb-stack-lg text-center">
        <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">
          Community Gallery
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
          A visual journey of our shared life in faith, fellowship, and academic pursuit. Witness the vibrant moments that define our Catholic student community.
        </p>
      </section>

      

      <GalleryGrid media={media} />
    </div>
  );
}