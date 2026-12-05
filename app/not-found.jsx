import SiteChrome from "@/components/SiteChrome";
import NotFoundView from "@/components/content-views/NotFoundView";
import { getPageContent } from "@/lib/content/getPageContent";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const [chrome, content] = await Promise.all([getPageContent("footer-navbar"), getPageContent("system-pages")]);
  return (
    <SiteChrome content={chrome}>
      <NotFoundView content={content} />
    </SiteChrome>
  );
}
