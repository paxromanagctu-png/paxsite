import HistoryShareView from "@/components/content-views/HistoryShareView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("history");
  return pageMeta("/about/history/share", c["history.form.heading"], c["history.form.intro"].slice(0, 160));
}

export default async function Page() {
  const content = await getPageContent("history");
  return <HistoryShareView content={content} />;
}
