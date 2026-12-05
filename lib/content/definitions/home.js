// Editable text for the Home page ("/").
// Each group's `anchor` matches a section id in components/content-views/HomeView.jsx.

const HERO_DEFAULT = [
  "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786045323/IMG_4103_yryd6h.jpg",
  "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786045322/IMG_4025_lao7yo.jpg",
  "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786045321/WhatsApp_Image_2026-08-06_at_19.40.35_iuqrdl.jpg",
  "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786070987/98f2c3060de55249e2aeda9fa3df4c61_Original_jgqnfb.jpg",
];

const home = {
  slug: "home",
  title: "Home",
  path: "/",
  icon: "home",
  description: "The first page visitors see: welcome banner, mission, latest news, photos and the support call to action.",
  groups: [
    {
      id: "hero",
      label: "Welcome banner",
      anchor: "hero",
      fields: [
        {
          key: "home.hero.images",
          label: "Background photos",
          type: "images",
          min: 1,
          max: 6,
          default: JSON.stringify(HERO_DEFAULT),
          hint: "Shown one after another behind the heading. Wide, bright photos work best.",
        },
        { key: "home.hero.title", label: "Heading", type: "text", maxLength: 60, default: "Pax Romana GCTU" },
        {
          key: "home.hero.subtitle",
          label: "Welcome message",
          type: "textarea",
          maxLength: 260,
          default:
            "Welcome to the Catholic students' community at Ghana Communication Technology University. We are united in faith, academic excellence, and purposeful fellowship.",
        },
        { key: "home.hero.primaryCta", label: "Main button", type: "text", maxLength: 30, default: "Join Our Community", hint: "Takes visitors to sign in or register." },
        { key: "home.hero.secondaryCta", label: "Second button", type: "text", maxLength: 30, default: "Support Us", hint: "Takes visitors to the Support Us page." },
      ],
    },
    {
      id: "mission",
      label: "Our mission",
      anchor: "mission",
      fields: [
        { key: "home.mission.badge", label: "Small label", type: "text", maxLength: 30, default: "Our Mission" },
        { key: "home.mission.heading", label: "Heading", type: "text", maxLength: 70, default: "Faith & Excellence at GCTU" },
        {
          key: "home.mission.paragraph1",
          label: "First paragraph",
          type: "textarea",
          maxLength: 500,
          default:
            "Pax Romana GCTU is more than a student group; it is a spiritual home away from home. We strive to nurture the Catholic faith among students while promoting academic diligence and moral integrity in the modern technological world.",
        },
        {
          key: "home.mission.paragraph2",
          label: "Second paragraph",
          type: "textarea",
          maxLength: 500,
          optional: true,
          default:
            "Through our regular liturgical celebrations, intellectual discourse, and community service, we form well-rounded individuals ready to impact society positively.",
        },
        { key: "home.mission.link", label: "Link to executives", type: "text", maxLength: 40, default: "Meet the Executives" },
        {
          key: "home.mission.image",
          label: "Photo",
          type: "image",
          default: "https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786047274/IMG_3654_gj3lri.heic",
        },
      ],
    },
    {
      id: "announcements",
      label: "Latest announcements",
      anchor: "announcements",
      fields: [
        { key: "home.announcements.heading", label: "Heading", type: "text", maxLength: 50, default: "Latest Announcements" },
        { key: "home.announcements.subheading", label: "Subheading", type: "text", maxLength: 80, default: "Stay updated with society news" },
        { key: "home.announcements.seeAll", label: "See-all link", type: "text", maxLength: 30, default: "See All Announcements" },
        {
          key: "home.announcements.empty",
          label: "Message when there are no announcements",
          type: "textarea",
          maxLength: 160,
          default: "No announcements yet. Check back soon for news from the society.",
        },
      ],
    },
    {
      id: "gallery",
      label: "Photo highlights",
      anchor: "gallery",
      fields: [
        { key: "home.gallery.heading", label: "Heading", type: "text", maxLength: 50, default: "Moments of Fellowship" },
        {
          key: "home.gallery.subheading",
          label: "Subheading",
          type: "textarea",
          maxLength: 160,
          default: "Glimpses into our community life, prayer, and academic journey.",
        },
        { key: "home.gallery.button", label: "Button", type: "text", maxLength: 30, default: "See More Photos" },
        {
          key: "home.gallery.photos",
          label: "Photos",
          type: "images",
          optional: true,
          max: 5,
          default: "[]",
          auto: "photos", // when empty, the page shows the newest gallery photos (pageData.photos)
          hint: "The first photo is shown large.",
        },
      ],
    },
    {
      id: "support",
      label: "Support call to action",
      anchor: "support",
      fields: [
        { key: "home.support.heading", label: "Heading", type: "text", maxLength: 80, default: "Help us continue our mission on campus." },
        {
          key: "home.support.body",
          label: "Message",
          type: "textarea",
          maxLength: 220,
          default: "Your support makes a significant difference in fostering faith and intellect among students.",
        },
        { key: "home.support.button", label: "Button", type: "text", maxLength: 30, default: "Support Us" },
      ],
    },
    {
      id: "seo",
      label: "Search engines & sharing",
      anchor: null,
      fields: [
        { key: "home.seo.title", label: "Browser tab title", type: "text", maxLength: 60, default: "Home", hint: "Shown as “<title> | Pax Romana GCTU”." },
        {
          key: "home.seo.description",
          label: "Search result description",
          type: "textarea",
          maxLength: 200,
          default:
            "Pax Romana GCTU is the Catholic students' community at Ghana Communication Technology University, united in faith, academic excellence, and purposeful fellowship.",
          hint: "Google shows about 155 characters.",
        },
      ],
    },
  ],
};

export default home;
