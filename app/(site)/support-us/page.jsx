import SupportUsView from "@/components/content-views/SupportUsView";
import { getPageContent } from "@/lib/content/getPageContent";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("support-us");
  return { title: c["support-us.seo.title"], description: c["support-us.seo.description"] };
}

export default async function Page() {
  const content = await getPageContent("support-us");
  return <SupportUsView content={content} />;
}
