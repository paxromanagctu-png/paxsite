export default function robots() {
  const baseUrl = "https://paxromanagctu.com";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal/", "/api/", "/preview/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}