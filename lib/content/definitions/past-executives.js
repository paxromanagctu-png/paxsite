// Editable text for the Past Executives page ("/about/past-executives").
// The people themselves are managed in Content Management → People.
// Each group's `anchor` matches a section id in components/content-views/PastExecutivesView.jsx.

const pastExecutives = {
  slug: "past-executives",
  title: "Past Executives",
  path: "/about/past-executives",
  icon: "history_edu",
  description: "Heading and introduction of the page listing past executives by term.",
  groups: [
    {
      id: "header",
      label: "Page header",
      anchor: "header",
      fields: [
        { key: "past-executives.header.heading", label: "Heading", type: "text", maxLength: 60, default: "Past Executives" },
        {
          key: "past-executives.header.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 400,
          default:
            "Every year, students have given their time and faith to lead Pax Romana GCTU. We remember and thank each of them for the community we share today.",
        },
        { key: "past-executives.header.back", label: "Back link", type: "text", maxLength: 30, default: "About Us" },
      ],
    },
    {
      id: "list",
      label: "List",
      anchor: "terms",
      fields: [
        {
          key: "past-executives.list.termLabel",
          label: "Term label",
          type: "text",
          maxLength: 30,
          optional: true,
          default: "Executive Committee",
          hint: "Shown before each term, e.g. “Executive Committee 2022/2023”.",
        },
        {
          key: "past-executives.list.empty",
          label: "Message when the list is empty",
          type: "textarea",
          maxLength: 200,
          default: "Our list of past executives is being put together. Please check back soon.",
        },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "past-executives.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Past Executives" },
        {
          key: "past-executives.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default: "The students who have led Pax Romana GCTU over the years, listed by term.",
        },
      ],
    },
  ],
};

export default pastExecutives;
