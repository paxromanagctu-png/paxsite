import HistoryView from "@/components/content-views/HistoryView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("history");
  return pageMeta("/about/history", c["history.seo.title"], c["history.seo.description"]);
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("history"), getPageData("history")]);
  return <HistoryView content={content} data={data} />;
}
