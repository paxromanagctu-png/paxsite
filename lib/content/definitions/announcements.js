// Editable text for the public Announcements page ("/announcements") and for the
// email sent when an announcement goes out by email (the "email" preview screen).
// The announcements themselves are written under Announcements in the admin portal.

const announcements = {
  slug: "announcements",
  title: "Announcements",
  path: "/announcements",
  icon: "campaign",
  description: "The public news feed (header, filter names, empty messages) and the wording of announcement emails.",
  views: [
    { id: "main", label: "Announcements page" },
    { id: "email", label: "Email", bare: true }, // shown without the site menu/footer
  ],
  groups: [
    {
      id: "header",
      label: "Page header",
      anchor: "header",
      fields: [
        { key: "announcements.header.heading", label: "Heading", type: "text", maxLength: 60, default: "Society Announcements" },
        {
          key: "announcements.header.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 240,
          default: "Stay updated with the latest news, events, and spiritual gatherings within our community.",
        },
      ],
    },
    {
      id: "filters",
      label: "Category names",
      anchor: "feed",
      fields: [
        { key: "announcements.filters.all", label: "“All” filter", type: "text", maxLength: 20, default: "All" },
        { key: "announcements.filters.event", label: "Events", type: "text", maxLength: 20, default: "Events", hint: "Used for the filter button and the label on each card." },
        { key: "announcements.filters.retreat", label: "Retreats", type: "text", maxLength: 20, default: "Retreats" },
        { key: "announcements.filters.meeting", label: "Meetings", type: "text", maxLength: 20, default: "Meetings" },
        { key: "announcements.filters.general", label: "General", type: "text", maxLength: 20, default: "General" },
        { key: "announcements.filters.urgent", label: "Urgent label", type: "text", maxLength: 20, default: "Urgent", hint: "Shown on announcements marked urgent." },
      ],
    },
    {
      id: "empty",
      label: "Empty messages",
      anchor: "feed",
      fields: [
        {
          key: "announcements.empty.none",
          label: "When there are no announcements at all",
          type: "textarea",
          maxLength: 200,
          default: "No announcements yet. Check back soon for news from the society.",
        },
        {
          key: "announcements.empty.category",
          label: "When a category has none",
          type: "textarea",
          maxLength: 200,
          default: "No announcements in this category yet.",
        },
      ],
    },
    {
      id: "email",
      label: "Announcement email",
      anchor: "email",
      view: "email",
      fields: [
        {
          key: "announcements.email.intro",
          label: "Line above the title",
          type: "text",
          maxLength: 60,
          optional: true,
          default: "News from Pax Romana GCTU",
          hint: "The announcement's own title and text come from what you write under Announcements.",
        },
        {
          key: "announcements.email.button",
          label: "Website button",
          type: "text",
          maxLength: 40,
          optional: true,
          default: "See all announcements",
          hint: "Opens the Announcements page. Leave empty to hide the button.",
        },
        {
          key: "announcements.email.signoff",
          label: "Sign-off",
          type: "textarea",
          maxLength: 160,
          optional: true,
          default: "God bless,\nThe Pax Romana GCTU Executive Committee",
          hint: "Press Enter for a new line.",
        },
        {
          key: "announcements.email.note",
          label: "Why they got this email",
          type: "textarea",
          maxLength: 200,
          optional: true,
          default: "You're receiving this because you're a member of Pax Romana GCTU or subscribed to our updates.",
        },
        { key: "announcements.email.footer", label: "Footer", type: "text", maxLength: 80, default: "Liberation For Peace — Pax Romana GCTU" },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "announcements.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Announcements" },
        {
          key: "announcements.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default: "News, events, retreats and meetings from Pax Romana GCTU, the Catholic students' community at GCTU.",
        },
      ],
    },
  ],
};

export default announcements;
