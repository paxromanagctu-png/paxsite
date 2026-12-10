// What search engines and link previews read about a public page.

/** The site's public address, without a trailing slash. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  "https://www.paxromanagctu.com"
)
  .trim()
  .replace(/\/+$/, "")
  .replace(/^(?!https?:\/\/)/, "https://");

/**
 * Metadata for one public page: title, description, the canonical address
 * (so Google treats paxsite-delta.vercel.app and the real domain as one site)
 * and the same title and description for WhatsApp/Facebook/X previews.
 * `path` is the page's address, e.g. "/about".
 */
// The share picture drawn by app/opengraph-image.jsx. Named here because a page
// that sets its own openGraph would otherwise lose it.
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Pax Romana GCTU: Catholic students at Ghana Communication Technology University",
};

export function pageMeta(path, title, description) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Pax Romana GCTU",
      type: "website",
      locale: "en_GH",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url] },
  };
}
