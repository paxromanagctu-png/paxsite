import AboutView from "@/components/content-views/AboutView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("about");
  return pageMeta("/about", c["about.seo.title"], c["about.seo.description"]);
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("about"), getPageData("about")]);
  return <AboutView content={content} data={data} />;
}
