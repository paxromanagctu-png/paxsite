// The list of public pages handed to Google (Search Console → Sitemaps → sitemap.xml).
// Pages behind a login, previews and one-off pages (reset password, unsubscribe) are left out.
import { SITE_URL } from "@/lib/seo";

const PAGES = [
  ["", 1, "weekly"],
  ["/announcements", 0.9, "daily"],
  ["/about", 0.8, "monthly"],
  ["/library", 0.8, "monthly"],
  ["/library/daily-prayers", 0.7, "daily"],
  ["/register", 0.7, "yearly"],
  ["/contact", 0.7, "yearly"],
  ["/support-us", 0.6, "monthly"],
  ["/gallery", 0.6, "weekly"],
  ["/about/history", 0.6, "monthly"],
  ["/about/past-executives", 0.5, "yearly"],
  ["/about/history/share", 0.4, "yearly"],
  ["/library/confess", 0.4, "yearly"],
  ["/privacy-policy", 0.2, "yearly"],
];

export default function sitemap() {
  return PAGES.map(([path, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
