import { NextResponse } from "next/server";
import { getPageContent } from "@/lib/content/getPageContent";

// Public, read-only text for screens that render in the browser only (the error page).
// Only the slugs listed here are served.
const PUBLIC_SLUGS = new Set(["system-pages"]);

export const revalidate = 60;

export async function GET(_request, { params }) {
  const { slug } = await params;
  if (!PUBLIC_SLUGS.has(slug)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ content: await getPageContent(slug) });
}
