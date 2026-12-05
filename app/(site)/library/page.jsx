import LibraryView from "@/components/content-views/LibraryView";
import { getPageContent } from "@/lib/content/getPageContent";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("library");
  return { title: c["library.seo.title"], description: c["library.seo.description"] };
}

export default async function Page() {
  const content = await getPageContent("library");
  return <LibraryView content={content} />;
}
