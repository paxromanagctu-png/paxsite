import GalleryView from "@/components/content-views/GalleryView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("gallery");
  return pageMeta("/gallery", c["gallery.seo.title"], c["gallery.seo.description"]);
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("gallery"), getPageData("gallery")]);
  return <GalleryView content={content} data={data} />;
}
