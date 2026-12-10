import SupportUsView from "@/components/content-views/SupportUsView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("support-us");
  return pageMeta("/support-us", c["support-us.seo.title"], c["support-us.seo.description"]);
}

export default async function Page() {
  const content = await getPageContent("support-us");
  return <SupportUsView content={content} />;
}
