export default function robots() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "https://paxromanagctu.com").trim().replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/portal/", "/api/", "/preview/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}