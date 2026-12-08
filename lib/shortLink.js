// Server-only: an announcement's links and their short codes, used in SMS as <site>/l/<code>
// (app/l/[code]/route.js redirects to the real link and counts the tap).
import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";

// No 0/o, 1/l/i: easy to read aloud or type from a printed notice. 31^5 ≈ 28 million codes.
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const CODE_LENGTH = 5;

function newCode() {
  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return code;
}

/**
 * Saves an announcement's links in order. A link in a position that already had one keeps
 * that short code, so texts already sent keep working (they open the new address); extra
 * old links are removed (their short links then open the Announcements page).
 */
export async function syncLinks(announcementId, links) {
  const existing = await prisma.announcementLink.findMany({ where: { announcementId }, orderBy: { position: "asc" } });
  for (const [position, l] of links.entries()) {
    const old = existing[position];
    if (old) {
      if (old.url !== l.url || old.label !== l.label) {
        await prisma.announcementLink.update({ where: { id: old.id }, data: { url: l.url, label: l.label, position } });
      }
      continue;
    }
    for (let attempt = 0; ; attempt++) {
      try {
        await prisma.announcementLink.create({ data: { announcementId, position, url: l.url, label: l.label, code: newCode() } });
        break;
      } catch (err) {
        if (err?.code !== "P2002" || attempt >= 5) throw err; // P2002: that code is taken; try another
      }
    }
  }
  const extra = existing.slice(links.length).map((l) => l.id);
  if (extra.length) await prisma.announcementLink.deleteMany({ where: { id: { in: extra } } });
}

/** Prisma `include` for an announcement's links, in order. */
export const LINKS = { links: { orderBy: { position: "asc" } } };
