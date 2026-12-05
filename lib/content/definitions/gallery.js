// Editable text for the Gallery page ("/gallery"). Photos are managed under Content → Gallery.

const gallery = {
  slug: "gallery",
  title: "Gallery",
  path: "/gallery",
  icon: "photo_library",
  description: "The photo gallery: header and the wording around albums. Photos and albums themselves are managed under Content → Gallery.",
  groups: [
    {
      id: "hero",
      label: "Page header",
      anchor: "hero",
      fields: [
        { key: "gallery.hero.heading", label: "Heading", type: "text", maxLength: 40, default: "Gallery" },
        {
          key: "gallery.hero.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 300,
          default:
            "Witness the moments of faith, fellowship, and academic excellence within the Pax Romana GCTU family. A visual journey of our shared spiritual life.",
        },
      ],
    },
    {
      id: "albums",
      label: "Albums",
      anchor: "albums",
      fields: [
        { key: "gallery.albums.all", label: "“All” filter", type: "text", maxLength: 20, default: "All" },
        { key: "gallery.albums.search", label: "Search box hint", type: "text", maxLength: 40, default: "Search albums..." },
        { key: "gallery.albums.viewAlbum", label: "Open-album link", type: "text", maxLength: 30, default: "View album" },
        { key: "gallery.albums.allAlbums", label: "Back-to-albums link", type: "text", maxLength: 30, default: "All Albums" },
        { key: "gallery.albums.allPhotos", label: "Name of the automatic “all photos” album", type: "text", maxLength: 40, default: "All Photos" },
        {
          key: "gallery.albums.allPhotosBody",
          label: "Description of the “all photos” album",
          type: "textarea",
          maxLength: 160,
          default: "Every photo from every album.",
        },
        { key: "gallery.albums.photos", label: "Word after the photo count", type: "text", maxLength: 20, default: "photos", hint: "Shown on each album card, e.g. “12 photos”." },
        { key: "gallery.albums.noAlbums", label: "Message when there are no photos", type: "textarea", maxLength: 160, default: "No albums yet." },
        { key: "gallery.albums.noMatch", label: "Message when a search finds nothing", type: "textarea", maxLength: 160, default: "No albums match your search." },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "gallery.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Gallery" },
        {
          key: "gallery.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default:
            "Browse photos and videos from Pax Romana GCTU events, masses, and fellowship gatherings — moments of faith and community life on campus.",
        },
      ],
    },
  ],
};

export default gallery;
