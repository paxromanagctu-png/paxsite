export default function sitemap() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "https://paxromanagctu.com").trim().replace(/\/+$/, "");

  const staticRoutes = [
    "",
    "/about",
    "/about/history",
    "/about/past-executives",
    "/contact",
    "/gallery",
    "/library",
    "/announcements",
    "/support-us",
    "/privacy-policy",
    "/login",
    "/register",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}