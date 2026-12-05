import GalleryView from "@/components/content-views/GalleryView";
import { getPageContent } from "@/lib/content/getPageContent";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("gallery");
  return { title: c["gallery.seo.title"], description: c["gallery.seo.description"] };
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("gallery"), getPageData("gallery")]);
  return <GalleryView content={content} data={data} />;
}
