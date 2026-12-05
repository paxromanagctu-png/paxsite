import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDefinition } from "@/lib/content/definitions";
import { getPageData } from "@/lib/content/pageData";
import ContentEditor from "@/components/content/ContentEditor";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { page } = await params;
  const definition = getDefinition(page);
  return { title: definition ? `Edit ${definition.title}` : "Page text" };
}

export default async function Page({ params }) {
  const { page } = await params;
  if (!getDefinition(page)) notFound();

  const [rows, data] = await Promise.all([
    prisma.siteContent.findMany({ where: { key: { startsWith: `${page}.` } } }),
    getPageData(page),
  ]);
  const overrides = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return <ContentEditor slug={page} initialOverrides={overrides} pageData={data} />;
}
