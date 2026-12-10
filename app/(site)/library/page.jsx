import LibraryView from "@/components/content-views/LibraryView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("library");
  return pageMeta("/library", c["library.seo.title"], c["library.seo.description"]);
}

export default async function Page() {
  const content = await getPageContent("library");
  return <LibraryView content={content} />;
}
