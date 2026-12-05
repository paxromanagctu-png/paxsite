// Admin-only page loaded inside the Content Management preview iframe.
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { isRegistered, getDefinition } from "@/lib/content/definitions";
import { getPageContent } from "@/lib/content/getPageContent";
import { getPageData } from "@/lib/content/pageData";
import PreviewHost from "@/components/content/PreviewHost";
import { getView } from "@/components/content-views";

export const dynamic = "force-dynamic";
export const metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }) {
  const { page } = await params;
  const { view = "main" } = await searchParams;
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN" || !isRegistered(page) || !getView(page, view)) notFound();

  // Every page is previewed inside the saved navbar/footer, except the
  // Footer & Navbar page itself, whose view draws them from the draft.
  const [content, data, chrome] = await Promise.all([getPageContent(page), getPageData(page), getPageContent("footer-navbar")]);
  return (
    <PreviewHost slug={page} view={view} initialContent={content} data={data} chrome={chrome} path={getDefinition(page).path} />
  );
}
