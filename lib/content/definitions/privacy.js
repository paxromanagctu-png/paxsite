// Editable text for the Privacy Policy page ("/privacy-policy").
// Each group's `anchor` matches a section id in components/content-views/PrivacyView.jsx.
// The defaults describe what this site actually collects; keep them true if features change.

export const PRIVACY_SECTIONS = 8;

const section = (n, heading, body) => ({
  id: `s${n}`,
  label: `Section ${n}`,
  anchor: `section-${n}`,
  fields: [
    { key: `privacy.s${n}.heading`, label: "Heading", type: "text", maxLength: 60, default: heading },
    { key: `privacy.s${n}.body`, label: "Text", type: "textarea", maxLength: 1500, default: body },
  ],
});

const privacy = {
  slug: "privacy",
  title: "Privacy Policy",
  path: "/privacy-policy",
  icon: "shield_person",
  description: "What information the society collects, why, who sees it and how members can ask about it.",
  groups: [
    {
      id: "hero",
      label: "Introduction",
      anchor: "hero",
      fields: [
        { key: "privacy.hero.heading", label: "Heading", type: "text", maxLength: 50, default: "Privacy Policy" },
        { key: "privacy.hero.updated", label: "Last updated (shown under the heading)", type: "text", maxLength: 40, default: "December 2026" },
        {
          key: "privacy.hero.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 600,
          default:
            "Pax Romana GCTU respects the people who trust us with their details. This page explains, in plain words, what we collect through this website, why we need it and how we look after it.",
        },
      ],
    },
    section(
      1,
      "What we collect",
      "When you register as a member: your name, email address, student ID, phone number, programme, level and the month you enrolled at GCTU.\n\nWhen you contact us or subscribe to our newsletter: your name, email address and your message.\n\nWhen you give or pay dues: the amount, the date and a payment reference. Card and mobile money details are entered with Paystack, never on our site, and we never see or store them."
    ),
    section(
      2,
      "Why we use it",
      "To run your membership: approving your account, keeping track of monthly dues and closing your login when your membership ends.\n\nTo keep in touch: announcements, dues reminders and replies to your messages, by email and, for members, by SMS.\n\nTo thank donors. A donor's name appears on our website only if they agree to it."
    ),
    section(
      3,
      "Who can see it",
      "Only the society's executives with administrator access can see member details, and every change they make is recorded in an activity log.\n\nWe share information only with the services that help us run the site: Paystack (payments), Cloudinary (photos), our email and SMS providers, and our hosting provider. We never sell your information or share it for advertising."
    ),
    section(
      4,
      "Cookies",
      "We use one essential cookie to keep you signed in to the member portal. We do not use advertising or tracking cookies."
    ),
    section(
      5,
      "How long we keep it",
      "Member records are kept for as long as you are a member and for a reasonable time after, so the society keeps an accurate record of its members and finances. Messages and newsletter subscriptions are kept until they are no longer needed or you ask us to remove them."
    ),
    section(
      6,
      "Keeping it safe",
      "Passwords are stored in scrambled (hashed) form, so nobody — including us — can read them. The site only works over a secure (HTTPS) connection, and payments are checked directly with Paystack before they are recorded."
    ),
    section(
      7,
      "Your choices",
      "You can ask to see the information we hold about you, to correct it, or to have it deleted where we no longer need it. You can unsubscribe from the newsletter at any time. Use the contact details below and we will reply as soon as we can."
    ),
    section(
      8,
      "Contact us",
      "If you have any question about your information, please reach out through our Contact page or speak to any member of the executive committee."
    ),
    {
      id: "closing",
      label: "Contact link",
      anchor: "closing",
      fields: [{ key: "privacy.closing.link", label: "Link text (goes to the Contact page)", type: "text", maxLength: 30, default: "Contact us" }],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "privacy.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Privacy Policy" },
        {
          key: "privacy.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default: "How Pax Romana GCTU collects, uses and protects the information of members, donors and visitors.",
        },
      ],
    },
  ],
};

export default privacy;
