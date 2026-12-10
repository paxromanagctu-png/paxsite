import PrivacyView from "@/components/content-views/PrivacyView";
import { getPageContent } from "@/lib/content/getPageContent";
import { pageMeta } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const c = await getPageContent("privacy");
  return pageMeta("/privacy-policy", c["privacy.seo.title"], c["privacy.seo.description"]);
}

export default async function Page() {
  const content = await getPageContent("privacy");
  return <PrivacyView content={content} />;
}
