// Editable text for the Contact page ("/contact").
// Each group's `anchor` matches a section id in components/content-views/ContactView.jsx.
// Optional fields left empty are hidden on the page.

const t = (key, label, def, maxLength, extra = {}) => ({ key, label, type: "text", maxLength, default: def, ...extra });

const contact = {
  slug: "contact",
  title: "Contact",
  path: "/contact",
  icon: "call",
  description: "Contact form labels, meeting place and times, contact details and social links.",
  groups: [
    {
      id: "intro",
      label: "Introduction",
      anchor: "intro",
      fields: [
        t("contact.intro.heading", "Heading", "Contact Us", 50),
        {
          key: "contact.intro.body",
          label: "Introduction",
          type: "textarea",
          maxLength: 300,
          default: "We'd love to hear from you. Whether you have a question about our meetings, events, or just want to connect, send us a message.",
        },
      ],
    },
    {
      id: "form",
      label: "Message form",
      anchor: "message-form",
      fields: [
        t("contact.form.heading", "Form heading", "Send a Message", 50),
        t("contact.form.name", "Name label", "Full Name", 30),
        t("contact.form.namePlaceholder", "Name example", "John Doe", 40),
        t("contact.form.email", "Email label", "Email Address", 30),
        t("contact.form.emailPlaceholder", "Email example", "john@example.com", 60),
        t("contact.form.subject", "Subject label", "Subject", 30),
        t("contact.form.subjectPlaceholder", "Subject example", "How can we help?", 60),
        t("contact.form.message", "Message label", "Message", 30),
        t("contact.form.messagePlaceholder", "Message example", "Your message here...", 80),
        t("contact.form.button", "Button", "Send Message", 30),
        {
          key: "contact.form.success",
          label: "Message after sending",
          type: "textarea",
          maxLength: 200,
          default: "Thank you for reaching out! We've received your message and will get back to you soon.",
        },
      ],
    },
    {
      id: "location",
      label: "Meeting location",
      anchor: "location",
      fields: [
        t("contact.location.heading", "Heading", "Meeting Location", 40),
        {
          key: "contact.location.address",
          label: "Address",
          type: "textarea",
          maxLength: 200,
          default: "GCTU Campus Chapel\nMain Campus, Tesano\nAccra, Ghana",
          hint: "Press Enter for each new line.",
        },
      ],
    },
    {
      id: "times",
      label: "Meeting times",
      anchor: "times",
      fields: [
        t("contact.times.heading", "Heading", "Meeting Times", 40),
        t("contact.times.label1", "First meeting", "Sunday Mass", 40, { optional: true, hint: "Leave a meeting and its time empty to hide that row." }),
        t("contact.times.time1", "First meeting time", "7:00 AM", 20, { optional: true }),
        t("contact.times.label2", "Second meeting", "Wednesday Meeting", 40, { optional: true }),
        t("contact.times.time2", "Second meeting time", "5:30 PM", 20, { optional: true }),
        t("contact.times.label3", "Third meeting", "Friday Prayers", 40, { optional: true }),
        t("contact.times.time3", "Third meeting time", "6:00 PM", 20, { optional: true }),
      ],
    },
    {
      id: "connect",
      label: "Contact details & social links",
      anchor: "connect",
      fields: [
        t("contact.connect.heading", "Heading", "Connect With Us", 40),
        t("contact.connect.email", "Email address", "support@paxromanagctu.com", 80, { optional: true, hint: "Shown as a tap-to-email link. Leave empty to hide." }),
        t("contact.connect.phone", "Phone number", "", 30, { optional: true, hint: "e.g. +233 24 000 0000. Shown as a tap-to-call link. Leave empty to hide." }),
        { key: "contact.connect.instagram", label: "Instagram link", type: "url", optional: true, default: "https://www.instagram.com/pax.romana.gctu", hint: "Full link, e.g. https://instagram.com/yourpage. Leave empty to hide." },
        { key: "contact.connect.facebook", label: "Facebook link", type: "url", optional: true, default: "", hint: "Leave empty to hide." },
        { key: "contact.connect.whatsapp", label: "WhatsApp link", type: "url", optional: true, default: "https://whatsapp.com/channel/0029VbE8vBmDjiOdY84sgy0d", hint: "e.g. https://wa.me/233240000000 or a group invite link. Leave empty to hide." },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        t("contact.seo.title", "Browser tab title", "Contact Us", 60),
        {
          key: "contact.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default: "Get in touch with Pax Romana GCTU — reach out with questions, prayer requests, or to learn more about joining our community.",
        },
      ],
    },
  ],
};

export default contact;
