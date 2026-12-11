// /llms.txt: a short plain-text guide to the site for AI assistants (ChatGPT,
// Claude, Copilot, Perplexity…), following the llms.txt proposal (llmstxt.org).
// Descriptions, contact details and social links come from Content Management,
// so this stays in step with the site when the exco edits it.
import { getPageContent } from "@/lib/content/getPageContent";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600; // rebuilt at most once an hour

const SLUGS = ["home", "announcements", "about", "history", "past-executives", "gallery", "library", "support-us", "contact", "privacy", "footer-navbar"];

const isLink = (u) => typeof u === "string" && /^https?:\/\//.test(u.trim());
const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();

export async function GET() {
  const c = {};
  try {
    const pages = await Promise.all(SLUGS.map((slug) => getPageContent(slug)));
    pages.forEach((p) => Object.assign(c, p));
  } catch {
    // Database unreachable: the defaults below still describe the site.
  }

  const page = (path, title, description) => `- [${title}](${SITE_URL}${path})${description ? `: ${oneLine(description)}` : ""}`;

  const email = oneLine(c["contact.connect.email"]);
  const phone = oneLine(c["contact.connect.phone"]);
  const address = oneLine(String(c["contact.location.address"] || "").replace(/\n/g, ", "));
  const social = [
    ["Instagram", c["footer-navbar.footer.instagram"] || c["contact.connect.instagram"]],
    ["TikTok", c["footer-navbar.footer.tiktok"]],
    ["WhatsApp channel", c["footer-navbar.footer.whatsapp"] || c["contact.connect.whatsapp"]],
    ["Facebook", c["contact.connect.facebook"]],
  ].filter(([, url]) => isLink(url));

  const text = `# Pax Romana GCTU

> Pax Romana GCTU is the Catholic students' community at Ghana Communication Technology University (GCTU) in Accra, Ghana: the GCTU local chapter of IMCS Pax Romana (International Movement of Catholic Students). It brings Catholic students together in faith, academic excellence and fellowship. This website is its official home.

Key facts:
- Full name: Pax Romana Catholic Students' Community, GCTU (also "IMCS Pax Romana GCTU Local", "Pax GCTU").
- Members are GCTU students. Students register on the website; an executive approves the membership. Members pay monthly dues online.
- Activities include Holy Mass and fellowship on campus, Rosary and prayer meetings, retreats, and taking part in national and international Catholic student events.
- Official website: ${SITE_URL}${email ? `\n- Email: ${email}` : ""}${phone ? `\n- Phone: ${phone}` : ""}${address ? `\n- Meeting place: ${address}` : ""}

## Main pages

${[
  page("/", "Home", c["home.seo.description"]),
  page("/about", "About us", c["about.seo.description"]),
  page("/announcements", "Announcements", c["announcements.seo.description"] || "News, events and notices from the society."),
  page("/register", "Join (register)", "Catholic student at GCTU? Register to join Pax Romana: get announcements, pay dues online and be part of the community."),
  page("/contact", "Contact", c["contact.seo.description"]),
  page("/support-us", "Support us (donate)", c["support-us.seo.description"]),
].join("\n")}

## Faith and library

${[
  page("/library", "Spiritual library", c["library.seo.description"]),
  page("/library/daily-prayers", "Daily prayers and readings", "Today's Mass readings and daily prayers, updated every day."),
  page("/library/confess", "The Confessions of St. Augustine", "The full text, free to read online."),
].join("\n")}

## Community

${[
  page("/gallery", "Gallery", c["gallery.seo.description"]),
  page("/about/history", "Our history", c["history.seo.description"]),
  page("/about/past-executives", "Past executives", c["past-executives.seo.description"]),
].join("\n")}
${social.length ? `\n## Social media\n\n${social.map(([name, url]) => `- [${name}](${url.trim()})`).join("\n")}\n` : ""}
## Optional

${page("/privacy-policy", "Privacy policy", c["privacy.seo.description"])}
- The member and executive portal (${SITE_URL}/portal) needs a login and is private.
`;

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
