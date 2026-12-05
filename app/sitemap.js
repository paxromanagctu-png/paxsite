export default function sitemap() {
  const baseUrl = "https://paxromanagctu.com"; // swap to your actual domain once live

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