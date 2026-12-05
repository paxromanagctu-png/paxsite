import AnnouncementsView from "@/components/content-views/AnnouncementsView";
import { getPageContent } from "@/lib/content/getPageContent";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("announcements");
  return { title: c["announcements.seo.title"], description: c["announcements.seo.description"] };
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("announcements"), getPageData("announcements")]);
  return <AnnouncementsView content={content} data={data} />;
}
