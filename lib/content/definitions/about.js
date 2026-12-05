// Editable text for the About Us page ("/about").
// Each group's `anchor` matches a section id in components/content-views/AboutView.jsx.

const value = (n, title, body) => [
  { key: `about.values.value${n}Title`, label: `Value ${n}: name`, type: "text", maxLength: 30, default: title },
  { key: `about.values.value${n}Body`, label: `Value ${n}: description`, type: "textarea", maxLength: 160, default: body },
];

const about = {
  slug: "about",
  title: "About Us",
  path: "/about",
  icon: "info",
  description: "Who the society is: introduction, core values, the executive council and a link to the history page.",
  groups: [
    {
      id: "intro",
      label: "Introduction",
      anchor: "intro",
      fields: [
        { key: "about.intro.heading", label: "Heading", type: "text", maxLength: 70, default: "Nurturing Faith, Inspiring Minds" },
        {
          key: "about.intro.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 600,
          default:
            "We are a vibrant community of Catholic students at Ghana Communication Technology University. Our mission is to foster spiritual growth, academic excellence, and selfless service, rooted deeply in the traditions of the Church while navigating modern university life.",
        },
      ],
    },
    {
      id: "values",
      label: "Core values",
      anchor: "values",
      fields: [
        { key: "about.values.heading", label: "Section heading", type: "text", maxLength: 50, default: "Our Core Values" },
        ...value(1, "Faith", "Deepening our relationship with God through prayer, sacraments, and reflection."),
        ...value(2, "Community", "Building a welcoming and supportive family away from home for all students."),
        ...value(3, "Service", "Extending Christ's love through charitable works and community outreach."),
        ...value(4, "Growth", "Encouraging intellectual, personal, and spiritual maturity during university years."),
      ],
    },
    {
      id: "leadership",
      label: "Leadership",
      anchor: "leadership",
      fields: [
        { key: "about.leadership.heading", label: "Section heading", type: "text", maxLength: 50, default: "Meet Our Leadership" },
        {
          key: "about.leadership.empty",
          label: "Message when no executives are listed",
          type: "textarea",
          maxLength: 160,
          default: "Leadership profiles coming soon.",
          hint: "Executives themselves are managed under Content → Executives.",
        },
      ],
    },
    {
      id: "patrons",
      label: "Patrons",
      anchor: "patrons",
      fields: [
        {
          key: "about.patrons.heading",
          label: "Section heading",
          type: "text",
          maxLength: 50,
          default: "Our Patrons",
          hint: "The people are managed in Content Management → People. This section is hidden while there are none.",
        },
        {
          key: "about.patrons.intro",
          label: "Introduction",
          type: "textarea",
          maxLength: 300,
          optional: true,
          default: "The patrons who guide, support and pray for our society.",
        },
      ],
    },
    {
      id: "keyPeople",
      label: "Key people",
      anchor: "key-people",
      fields: [
        {
          key: "about.keyPeople.heading",
          label: "Section heading",
          type: "text",
          maxLength: 50,
          default: "People Who Shape Our Community",
          hint: "Hidden while there are no key people in Content Management → People.",
        },
        { key: "about.keyPeople.intro", label: "Introduction", type: "textarea", maxLength: 300, optional: true, default: "" },
      ],
    },
    {
      id: "pastCta",
      label: "Past executives link",
      anchor: "past-cta",
      fields: [
        { key: "about.pastCta.heading", label: "Heading", type: "text", maxLength: 80, default: "Those who led before us" },
        { key: "about.pastCta.link", label: "Link text", type: "text", maxLength: 40, default: "Meet our past executives" },
      ],
    },
    {
      id: "history",
      label: "Link to Our History",
      anchor: "history-cta",
      fields: [
        { key: "about.history.heading", label: "Heading", type: "text", maxLength: 80, default: "Rooted in tradition, growing in faith." },
        { key: "about.history.link", label: "Link text", type: "text", maxLength: 40, default: "Read our full history" },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "about.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "About Us" },
        {
          key: "about.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 160,
          default: "Learn about Pax Romana GCTU's mission, history, and executive council — nurturing Catholic faith and academic excellence at GCTU.",
        },
      ],
    },
  ],
};

export default about;
