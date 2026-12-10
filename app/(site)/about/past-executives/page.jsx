import PastExecutivesView from "@/components/content-views/PastExecutivesView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("past-executives");
  return pageMeta("/about/past-executives", c["past-executives.seo.title"], c["past-executives.seo.description"]);
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("past-executives"), getPageData("past-executives")]);
  return <PastExecutivesView content={content} data={data} />;
}
