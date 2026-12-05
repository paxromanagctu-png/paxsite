// Editable text for the Our History page ("/about/history") and its
// "Share your story" form ("/about/history/share").
// Each group's `anchor` matches a section id in components/content-views/HistoryView.jsx.

const history = {
  slug: "history",
  title: "Our History",
  path: "/about/history",
  extraPaths: ["/about/history/share"],
  // Screens the preview can show; groups pick one with `view` (default "main").
  views: [
    { id: "main", label: "Our History" },
    { id: "share", label: "Share form" },
  ],
  icon: "auto_stories",
  description: "The society's timeline, plus the form alumni use to share a story (each one waits for approval under Content → History).",
  groups: [
    {
      id: "header",
      label: "Page header",
      anchor: "header",
      fields: [
        { key: "history.header.heading", label: "Heading", type: "text", maxLength: 60, default: "Our Journey in Faith" },
        {
          key: "history.header.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 300,
          default:
            "Tracing the roots of Pax Romana GCTU. A testament to student devotion, academic excellence, and community spirit since our founding.",
        },
        {
          key: "history.timeline.empty",
          label: "Message when the timeline is empty",
          type: "textarea",
          maxLength: 160,
          default: "Our story is still being written here — check back soon.",
          hint: "Timeline entries are managed under Content → History.",
        },
      ],
    },
    {
      id: "cta",
      label: "Invitation to alumni",
      anchor: "share",
      fields: [
        { key: "history.cta.heading", label: "Heading", type: "text", maxLength: 70, default: "Were you part of our leadership?" },
        {
          key: "history.cta.body",
          label: "Message",
          type: "textarea",
          maxLength: 260,
          default:
            "Your legacy is woven into our history. Share your experiences, reflections, and prayers to inspire the next generation of Catholic leaders.",
        },
        { key: "history.cta.button", label: "Button", type: "text", maxLength: 30, default: "Share Reflection" },
      ],
    },
    {
      id: "form",
      label: "Share-your-story form",
      view: "share",
      anchor: "share-form",
      fields: [
        { key: "history.form.heading", label: "Form heading", type: "text", maxLength: 60, default: "Share Your Story" },
        {
          key: "history.form.intro",
          label: "Form introduction",
          type: "textarea",
          maxLength: 400,
          default:
            "Tell us about your time with Pax Romana GCTU — a milestone, a memory or a reflection. Our executives review every story before it appears on the timeline.",
        },
        {
          key: "history.form.success",
          label: "Thank-you message after sending",
          anchor: "share-success",
          type: "textarea",
          maxLength: 300,
          default: "Thank you for sharing your story. Our executives will review it and add it to the timeline soon.",
        },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "history.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Our History" },
        {
          key: "history.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 160,
          default: "The story of Pax Romana GCTU — milestones, leaders and memories of the Catholic students' community at GCTU.",
        },
      ],
    },
  ],
};

export default history;
