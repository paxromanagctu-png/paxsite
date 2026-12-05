// Registry of pages whose text is editable from Content Management.
// Safe to import from client components: definitions are plain data.
import home from "./home";
import about from "./about";
import history from "./history";
import announcements from "./announcements";
import gallery from "./gallery";
import library from "./library";
import supportUs from "./support-us";
import contact from "./contact";
import footerNavbar from "./footer-navbar";
import pastExecutives from "./past-executives";
import memberMessages from "./member-messages";
import privacy from "./privacy";
import systemPages from "./system-pages";
import emails from "./emails";

/** Every slug the hub knows about, in display order. Registered ones go live. */
export const PAGE_ROADMAP = [
  { slug: "home", name: "Home", icon: "home" },
  { slug: "about", name: "About Us", icon: "info" },
  { slug: "history", name: "Our History", icon: "auto_stories" },
  { slug: "past-executives", name: "Past Executives", icon: "history_edu" },
  { slug: "announcements", name: "Announcements", icon: "campaign" },
  { slug: "gallery", name: "Gallery", icon: "photo_library" },
  { slug: "library", name: "Spiritual Library", icon: "menu_book" },
  { slug: "support-us", name: "Support Us", icon: "volunteer_activism" },
  { slug: "contact", name: "Contact", icon: "call" },
  { slug: "privacy", name: "Privacy Policy", icon: "shield_person" },
  { slug: "footer-navbar", name: "Footer & Navbar", icon: "web" },
  { slug: "system-pages", name: "Not Found & Error Pages", icon: "report" },
  { slug: "member-messages", name: "Member Messages", icon: "mark_email_unread" },
  { slug: "emails", name: "Emails", icon: "forward_to_inbox" },
];

const definitions = { home, about, history, announcements, gallery, library, "support-us": supportUs, contact, "footer-navbar": footerNavbar, "past-executives": pastExecutives, "member-messages": memberMessages, privacy, "system-pages": systemPages, emails };

export function getDefinition(slug) {
  return definitions[slug] || null;
}

export function isRegistered(slug) {
  return Boolean(definitions[slug]);
}

export function allFields(definition) {
  return definition.groups.flatMap((g) => g.fields);
}

export function defaultsFor(definition) {
  return Object.fromEntries(allFields(definition).map((f) => [f.key, f.default]));
}
