// Gallery page markup. Pure: renders from `content` (editable text) and `data` (Cloudinary media).
// Section ids match anchors in lib/content/definitions/gallery.js.
import GalleryHero from "@/components/GalleryHero";
import GalleryAlbums from "@/components/GalleryAlbums";

export default function GalleryView({ content: c, data = {} }) {
  const labels = {
    all: c["gallery.albums.all"],
    search: c["gallery.albums.search"],
    viewAlbum: c["gallery.albums.viewAlbum"],
    allAlbums: c["gallery.albums.allAlbums"],
    allPhotos: c["gallery.albums.allPhotos"],
    allPhotosBody: c["gallery.albums.allPhotosBody"],
    photos: c["gallery.albums.photos"],
    noAlbums: c["gallery.albums.noAlbums"],
    noMatch: c["gallery.albums.noMatch"],
  };

  return (
    <>
      <div id="hero" className="scroll-mt-24">
        <GalleryHero heading={c["gallery.hero.heading"]} body={c["gallery.hero.body"]} />
      </div>
      <div id="albums" className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg scroll-mt-24">
        <GalleryAlbums albums={data.albums || []} photos={data.photos || []} categories={data.categories || []} labels={labels} />
      </div>
    </>
  );
}
