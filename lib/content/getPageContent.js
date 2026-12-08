// Server-only: read a page's text (defaults merged with saved overrides).
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getDefinition, defaultsFor } from "./definitions";

/**
 * Returns { [key]: text } for every field of the page.
 * Saved text is cached until an admin saves the page in Content Management
 * (which clears the `content:<slug>` tag) or for an hour at most. If the
 * database is unreachable the defaults are returned, so the public site never
 * breaks because of the editor (a failed read is not cached).
 */
export const contentTag = (slug) => `content:${slug}`;
const savedRows = (slug) =>
  unstable_cache(
    () => prisma.siteContent.findMany({ where: { key: { startsWith: `${slug}.` } }, select: { key: true, value: true } }),
    ["page-content", slug],
    { tags: ["content", contentTag(slug)], revalidate: 3600 },
  )();

export const getPageContent = cache(async (slug) => {
  const definition = getDefinition(slug);
  if (!definition) throw new Error(`No content definition for "${slug}"`);

  const content = defaultsFor(definition);
  try {
    const rows = await savedRows(slug);
    for (const row of rows) {
      if (row.key in content) content[row.key] = row.value;
    }
  } catch (err) {
    console.error(`[content] Falling back to defaults for "${slug}":`, err.message);
  }
  return content;
});
