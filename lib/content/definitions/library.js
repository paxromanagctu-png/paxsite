// Editable text for the Spiritual Library page ("/library").
// Each group's `anchor` matches a section id in components/content-views/LibraryView.jsx.

const card = (n, title, body, href) => [
  { key: `library.cards.card${n}Title`, label: `Card ${n}: title`, type: "text", maxLength: 40, default: title },
  { key: `library.cards.card${n}Body`, label: `Card ${n}: description`, type: "textarea", maxLength: 200, default: body },
  { key: `library.cards.card${n}Link`, label: `Card ${n}: link`, type: "url", maxLength: 300, default: href },
];

const legionLink = (n, label, href) => [
  { key: `library.legion.link${n}Label`, label: `Quick link ${n}: text`, type: "text", maxLength: 40, default: label },
  { key: `library.legion.link${n}Url`, label: `Quick link ${n}: address`, type: "url", maxLength: 300, default: href },
];

const library = {
  slug: "library",
  title: "Spiritual Library",
  path: "/library",
  icon: "menu_book",
  description: "Prayers and reading: the introduction, resource cards, Legion of Mary section, featured book and the newsletter sign-up.",
  groups: [
    {
      id: "hero",
      label: "Introduction",
      anchor: "hero",
      fields: [
        { key: "library.hero.badge", label: "Small label", type: "text", maxLength: 30, default: "Sacred Study" },
        { key: "library.hero.heading", label: "Heading", type: "text", maxLength: 50, default: "Spiritual Library" },
        {
          key: "library.hero.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 300,
          default:
            "Discover peace and wisdom through our curated collection of texts, prayers, and reflections designed to nourish your academic and spiritual journey.",
        },
        {
          key: "library.hero.image",
          label: "Photo",
          type: "image",
          default: "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786230009/IMG_3968_bzhrru.jpg",
        },
      ],
    },
    {
      id: "cards",
      label: "Collections",
      anchor: "collections",
      fields: [
        { key: "library.cards.heading", label: "Section heading", type: "text", maxLength: 40, default: "Collections" },
        { key: "library.cards.linkLabel", label: "Link text on every card", type: "text", maxLength: 30, default: "View Resource" },
        ...card(
          1,
          "Daily Prayers",
          "Morning and evening devotions, novenas, and rosary guides to anchor your daily routine in faith.",
          "/library/daily-prayers"
        ),
        ...card(
          2,
          "Bible Study Guides",
          "Official USCCB study materials, commentaries, and guides for personal or group Scripture study.",
          "https://www.usccb.org/offices/new-american-bible/study-materials"
        ),
        ...card(
          3,
          "Liturgical Music",
          "A free collection of Catholic hymn sheet music for choir, organ, and congregational singing.",
          "https://musescore.com/artist/catholic_hymn-378098"
        ),
        ...card(
          4,
          "Legion of Mary",
          "A lay apostolic organisation at the service of the Church, dedicated to spiritual development and evangelization.",
          "#legion-of-mary"
        ),
      ],
    },
    {
      id: "legion",
      label: "Legion of Mary",
      anchor: "legion-of-mary",
      fields: [
        { key: "library.legion.heading", label: "Heading", type: "text", maxLength: 50, default: "Legion of Mary Prayers" },
        {
          key: "library.legion.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 400,
          default:
            "The Legion of Mary is a lay apostolic organisation at the service of the Church, under ecclesiastical guidance. Its official prayers, the Tessera, are recited at every meeting to nourish the spiritual life of its members.",
        },
        { key: "library.legion.boxTitle", label: "Box title", type: "text", maxLength: 50, default: "Prayers, History & Resources" },
        { key: "library.legion.boxBody", label: "Box text", type: "textarea", maxLength: 160, default: "Compiled and maintained by a member of our own community." },
        { key: "library.legion.button", label: "Button text", type: "text", maxLength: 40, default: "Visit Legion of Mary Site" },
        { key: "library.legion.buttonUrl", label: "Button link", type: "url", maxLength: 300, default: "https://legionary.pages.dev/" },
        ...legionLink(1, "The Tessera", "https://legionary.pages.dev/index.html#tessera"),
        ...legionLink(2, "History of Frank Duff", "https://legionary.pages.dev/index.html#frank-duff"),
        ...legionLink(3, "Prayer for Beatification", "https://legionary.pages.dev/index.html#beatification-prayer"),
        ...legionLink(4, "Rosary Prayers", "https://legionary.pages.dev/rosary.html"),
      ],
    },
    {
      id: "featured",
      label: "Featured reading",
      anchor: "featured",
      fields: [
        { key: "library.featured.badge", label: "Small label", type: "text", maxLength: 30, default: "Featured Reading" },
        { key: "library.featured.title", label: "Book title", type: "text", maxLength: 80, default: "The Confessions of St. Augustine" },
        {
          key: "library.featured.body",
          label: "Description",
          type: "textarea",
          maxLength: 600,
          default:
            "A profound spiritual autobiography that chronicles Augustine's journey from wayward youth to devout Christian. This timeless classic remains one of the most influential works in Western theology and philosophy, offering deep insights into human nature, grace, and the search for truth.",
        },
        { key: "library.featured.readLabel", label: "Read button", type: "text", maxLength: 30, default: "Read Online" },
        { key: "library.featured.downloadLabel", label: "Download button", type: "text", maxLength: 30, default: "Download PDF" },
        {
          key: "library.featured.image",
          label: "Cover photo",
          type: "image",
          optional: true,
          default: "",
          hint: "Optional. Without a photo, a navy panel with a book icon is shown.",
        },
      ],
    },
    {
      id: "newsletter",
      label: "Newsletter sign-up",
      anchor: "newsletter",
      fields: [
        { key: "library.newsletter.heading", label: "Heading", type: "text", maxLength: 60, default: "Weekly Spiritual Reflections" },
        {
          key: "library.newsletter.body",
          label: "Message",
          type: "textarea",
          maxLength: 260,
          default: "Sign up to receive curated readings, saint quotes, and thoughtful reflections directly to your inbox every Sunday morning.",
        },
        { key: "library.newsletter.placeholder", label: "Email box hint", type: "text", maxLength: 40, default: "Your student email address" },
        { key: "library.newsletter.button", label: "Button", type: "text", maxLength: 20, default: "Subscribe" },
        {
          key: "library.newsletter.success",
          label: "Message after subscribing",
          type: "textarea",
          maxLength: 160,
          default: "You're subscribed! Look out for Sunday's reflection.",
        },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "library.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Spiritual Library" },
        {
          key: "library.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default:
            "Prayers, devotional readings, and spiritual resources for Pax Romana GCTU members — including Legion of Mary prayers and curated Catholic texts.",
        },
      ],
    },
  ],
};

export default library;
