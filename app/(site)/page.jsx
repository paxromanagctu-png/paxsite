import HomeView from "@/components/content-views/HomeView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";
import { getPageData } from "@/lib/content/pageData";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("home");
  // Google shows this as the site's main result, so lead with the name, not "Home".
  const t = c["home.seo.title"]?.trim();
  const title = !t || t === "Home" ? "Pax Romana GCTU | Catholic Students' Union" : `${t} | Pax Romana GCTU`;
  return { ...pageMeta("/", title, c["home.seo.description"]), title: { absolute: title } };
}

export default async function Page() {
  const [content, data] = await Promise.all([getPageContent("home"), getPageData("home")]);
  return <HomeView content={content} data={data} />;
}
