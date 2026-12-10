import ContactView from "@/components/content-views/ContactView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("contact");
  return pageMeta("/contact", c["contact.seo.title"], c["contact.seo.description"]);
}

export default async function Page() {
  const content = await getPageContent("contact");
  return <ContactView content={content} />;
}
