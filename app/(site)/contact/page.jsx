import ContactView from "@/components/content-views/ContactView";
import { getPageContent } from "@/lib/content/getPageContent";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("contact");
  return { title: c["contact.seo.title"], description: c["contact.seo.description"] };
}

export default async function Page() {
  const content = await getPageContent("contact");
  return <ContactView content={content} />;
}
