import SiteChrome from "@/components/SiteChrome";
import PageTransition from "@/components/PageTransition";
import { getPageContent } from "@/lib/content/getPageContent";

export default async function SiteLayout({ children }) {
  const chrome = await getPageContent("footer-navbar");
  return (
    <SiteChrome content={chrome}>
      <PageTransition>{children}</PageTransition>
    </SiteChrome>
  );
}
