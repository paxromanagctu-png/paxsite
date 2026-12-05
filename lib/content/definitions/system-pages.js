// Editable text for the "page not found" (404) and "something went wrong" screens.
// Each group's `anchor` matches an id in components/content-views/NotFoundView.jsx / ErrorView.jsx.

const systemPages = {
  slug: "system-pages",
  title: "Not Found & Error Pages",
  path: "/this-page-does-not-exist",
  icon: "report",
  description: "What visitors see when a link is broken (404) or something goes wrong on our side.",
  views: [
    { id: "main", label: "Page not found" },
    { id: "error", label: "Something went wrong" },
  ],
  groups: [
    {
      id: "notFound",
      label: "Page not found (404)",
      anchor: "not-found",
      fields: [
        { key: "system-pages.notFound.badge", label: "Small label", type: "text", maxLength: 30, default: "Error 404" },
        { key: "system-pages.notFound.heading", label: "Heading", type: "text", maxLength: 60, default: "We couldn't find that page" },
        {
          key: "system-pages.notFound.body",
          label: "Message",
          type: "textarea",
          maxLength: 300,
          default: "The link may be old, or the page may have moved. Let's get you back on the path — peace be with you.",
        },
        { key: "system-pages.notFound.homeButton", label: "Main button (goes home)", type: "text", maxLength: 30, default: "Back to home" },
        { key: "system-pages.notFound.contactButton", label: "Second button (goes to Contact)", type: "text", maxLength: 30, default: "Contact us" },
      ],
    },
    {
      id: "error",
      label: "Something went wrong",
      anchor: "error",
      view: "error",
      fields: [
        { key: "system-pages.error.heading", label: "Heading", type: "text", maxLength: 60, default: "Something went wrong" },
        {
          key: "system-pages.error.body",
          label: "Message",
          type: "textarea",
          maxLength: 300,
          default: "Sorry — this page didn't load properly. Please try again. If it keeps happening, let us know and we'll fix it.",
        },
        { key: "system-pages.error.retryButton", label: "Main button (tries again)", type: "text", maxLength: 30, default: "Try again" },
        { key: "system-pages.error.homeButton", label: "Second button (goes home)", type: "text", maxLength: 30, default: "Back to home" },
      ],
    },
  ],
};

export default systemPages;
