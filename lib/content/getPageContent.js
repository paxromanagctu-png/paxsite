// Server-only: read a page's text (defaults merged with saved overrides).
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { getDefinition, defaultsFor } from "./definitions";

/**
 * Returns { [key]: text } for every field of the page.
 * Cached per request. If the database is unreachable the defaults are
 * returned, so the public site never breaks because of the editor.
 */
export const getPageContent = cache(async (slug) => {
  const definition = getDefinition(slug);
  if (!definition) throw new Error(`No content definition for "${slug}"`);

  const content = defaultsFor(definition);
  try {
    const rows = await prisma.siteContent.findMany({
      where: { key: { startsWith: `${slug}.` } },
      select: { key: true, value: true },
    });
    for (const row of rows) {
      if (row.key in content) content[row.key] = row.value;
    }
  } catch (err) {
    console.error(`[content] Falling back to defaults for "${slug}":`, err.message);
  }
  return content;
});
