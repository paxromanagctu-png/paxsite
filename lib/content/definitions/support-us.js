// Editable text for the Support Us page ("/support-us").
// Each group's `anchor` matches a section id in components/content-views/SupportUsView.jsx.

const supportUs = {
  slug: "support-us",
  title: "Support Us",
  path: "/support-us",
  icon: "volunteer_activism",
  description: "Public giving: why to give, the photo, quick amounts and every label on the donation form.",
  groups: [
    {
      id: "intro",
      label: "Introduction",
      anchor: "intro",
      fields: [
        { key: "support-us.intro.badge", label: "Small label", type: "text", maxLength: 30, default: "Support Our Mission" },
        {
          key: "support-us.intro.heading",
          label: "Heading",
          type: "textarea",
          maxLength: 80,
          default: "Empowering Faith,\nEnriching Student Life.",
          hint: "Press Enter for a line break.",
        },
        {
          key: "support-us.intro.body",
          label: "Why give",
          type: "textarea",
          maxLength: 600,
          default:
            "Your generous contributions are the lifeblood of our society. They directly fund spiritual retreats that deepen our faith, provide essential welfare support to students in need, and power our community outreach programs that serve the wider GCTU campus.",
        },
        {
          key: "support-us.intro.image",
          label: "Photo",
          type: "image",
          default: "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786045322/IMG_4025_lao7yo.jpg",
        },
      ],
    },
    {
      id: "form",
      label: "Donation form",
      anchor: "donate",
      fields: [
        { key: "support-us.form.heading", label: "Form heading", type: "text", maxLength: 50, default: "Make a Donation" },
        { key: "support-us.form.intro", label: "Form introduction", type: "text", maxLength: 120, default: "Select an amount or enter a custom contribution." },
        {
          key: "support-us.form.amounts",
          label: "Quick amounts (GHS)",
          type: "amounts",
          max: 6,
          default: "50, 100, 200",
          hint: "Whole numbers separated by commas, e.g. 20, 50, 100, 200.",
        },
        { key: "support-us.form.customAmount", label: "Custom amount label", type: "text", maxLength: 40, default: "Custom Amount (GHS)" },
        { key: "support-us.form.customPlaceholder", label: "Custom amount hint", type: "text", maxLength: 40, default: "Enter amount" },
        { key: "support-us.form.name", label: "Name label", type: "text", maxLength: 30, default: "Full Name" },
        { key: "support-us.form.email", label: "Email label", type: "text", maxLength: 30, default: "Email Address" },
        { key: "support-us.form.anonymous", label: "Anonymous option", type: "text", maxLength: 40, default: "Give anonymously" },
        {
          key: "support-us.form.button",
          label: "Button",
          type: "text",
          maxLength: 40,
          default: "Give GHS {amount} Now",
          hint: "{amount} is replaced with the chosen amount.",
        },
        { key: "support-us.form.success", label: "Thank-you message", type: "textarea", maxLength: 200, default: "Thank you for your generous gift!" },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "support-us.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Support Us" },
        {
          key: "support-us.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default: "Support the mission of Pax Romana GCTU through donations and dues — helping us continue fostering faith and fellowship on campus.",
        },
      ],
    },
  ],
};

export default supportUs;
