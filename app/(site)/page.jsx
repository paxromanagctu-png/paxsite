import HomeView from "@/components/content-views/HomeView";
import { getPageContent } from "@/lib/content/getPageContent";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("home");
  return { title: c["home.seo.title"], description: c["home.seo.description"] };
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("home"), getPageData("home")]);
  return <HomeView content={content} data={data} />;
}
