import HistoryShareView from "@/components/content-views/HistoryShareView";
import { getPageContent } from "@/lib/content/getPageContent";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("history");
  return { title: c["history.form.heading"], description: c["history.form.intro"].slice(0, 160) };
}

export default async function Page() {
  const content = await getPageContent("history");
  return <HistoryShareView content={content} />;
}
