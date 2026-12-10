// Editable text shown on every public page: the top/bottom navigation and the footer.
// Read by components/Navbar.jsx and components/Footer.jsx; previewed with
// components/content-views/FooterNavbarView.jsx. Link destinations are fixed;
// only their wording changes.

const t = (key, label, def, maxLength, extra = {}) => ({ key, label, type: "text", maxLength, default: def, ...extra });

const footerNavbar = {
  slug: "footer-navbar",
  title: "Footer & Navbar",
  path: "/",
  sitewide: true, // saving refreshes every public page
  icon: "web",
  description: "The menu at the top (and bottom on phones) and the footer, shown on every public page.",
  groups: [
    {
      id: "nav",
      label: "Navigation menu",
      anchor: "site-nav",
      fields: [
        t("footer-navbar.nav.brand", "Site name (top left)", "Pax Romana GCTU", 40),
        t("footer-navbar.nav.home", "Home link", "Home", 15),
        t("footer-navbar.nav.about", "About link", "About", 15),
        t("footer-navbar.nav.events", "Announcements link", "Events", 15, { hint: "Goes to the Announcements page." }),
        t("footer-navbar.nav.library", "Library link", "Library", 15),
        t("footer-navbar.nav.gallery", "Gallery link", "Gallery", 15),
        t("footer-navbar.nav.portal", "Student portal link", "Portal", 15),
        t("footer-navbar.nav.support", "Support button", "Support", 20, { hint: "The highlighted button that goes to Support Us." }),
      ],
    },
    {
      id: "footer",
      label: "Footer",
      anchor: "site-footer",
      fields: [
        t("footer-navbar.footer.name", "Name", "Pax Romana GCTU", 40),
        {
          key: "footer-navbar.footer.tagline",
          label: "Tagline",
          type: "textarea",
          maxLength: 160,
          default: "Nurturing faith and building intellect within the university community.",
        },
        t("footer-navbar.footer.linksHeading", "Links heading", "Quick Links", 30),
        t("footer-navbar.footer.about", "About link", "About Us", 30),
        t("footer-navbar.footer.contact", "Contact link", "Contact Us", 30),
        t("footer-navbar.footer.privacy", "Privacy link", "Privacy Policy", 30),
        t("footer-navbar.footer.library", "Library link", "Spiritual Library", 30),
        t("footer-navbar.footer.email", "Email (envelope icon)", "support@paxromanagctu.com", 80, {
          optional: true,
          hint: "Usually the same as on the Contact page. Leave empty to hide the icon.",
        }),
        { key: "footer-navbar.footer.instagram", label: "Instagram link", type: "url", optional: true, default: "https://www.instagram.com/pax.romana.gctu", hint: "Full link, e.g. https://instagram.com/paxromanagctu. Leave empty to hide the icon." },
        { key: "footer-navbar.footer.tiktok", label: "TikTok link", type: "url", optional: true, default: "https://www.tiktok.com/@pax.romana.gctu", hint: "Full link, e.g. https://www.tiktok.com/@paxromanagctu. Leave empty to hide the icon." },
        { key: "footer-navbar.footer.whatsapp", label: "WhatsApp channel link", type: "url", optional: true, default: "https://whatsapp.com/channel/0029VbE8vBmDjiOdY84sgy0d", hint: "From WhatsApp: Updates → your channel → Share → Copy link (https://whatsapp.com/channel/…). Leave empty to hide the icon." },
        t("footer-navbar.footer.motto", "Motto", "Liberation For Peace", 60),
      ],
    },
    {
      id: "newsletter",
      label: "Newsletter sign-up (footer)",
      anchor: "site-footer",
      fields: [
        t("footer-navbar.newsletter.heading", "Heading", "Stay connected", 40),
        {
          key: "footer-navbar.newsletter.body",
          label: "Message",
          type: "textarea",
          maxLength: 200,
          default: "Get our announcements, events and reflections by email. You can unsubscribe at any time.",
        },
        t("footer-navbar.newsletter.placeholder", "Email box hint", "Your email address", 40),
        t("footer-navbar.newsletter.button", "Button", "Subscribe", 20),
        {
          key: "footer-navbar.newsletter.success",
          label: "Message after subscribing",
          type: "textarea",
          maxLength: 160,
          default: "You're subscribed! Check your inbox for a welcome email.",
        },
      ],
    },
  ],
};

export default footerNavbar;
