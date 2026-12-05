// Public Announcements page markup. Pure: renders from `content` (editable text) and
// `data` (published public announcements). Section ids match anchors in
// lib/content/definitions/announcements.js.
import AnnouncementsFeed from "@/components/AnnouncementsFeed";

export default function AnnouncementsView({ content: c, data = {} }) {
  const labels = {
    ALL: c["announcements.filters.all"],
    EVENT: c["announcements.filters.event"],
    RETREAT: c["announcements.filters.retreat"],
    MEETING: c["announcements.filters.meeting"],
    GENERAL: c["announcements.filters.general"],
    URGENT: c["announcements.filters.urgent"],
    emptyNone: c["announcements.empty.none"],
    emptyCategory: c["announcements.empty.category"],
  };

  return (
    <div className="flex-grow pt-[100px] pb-stack-lg md:pt-[120px] px-container-padding-mobile md:px-container-padding-desktop max-w-5xl mx-auto w-full">
      <header
        id="header"
        className="mb-stack-lg text-center md:text-left flex flex-col md:flex-row justify-between items-center md:items-end border-b border-outline-variant/30 pb-stack-md scroll-mt-24"
      >
        <div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">
            {c["announcements.header.heading"]}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl whitespace-pre-line">{c["announcements.header.body"]}</p>
        </div>
        <div className="hidden md:flex h-12 w-12 rounded-full bg-surface-container-highest items-center justify-center text-primary mt-4 md:mt-0">
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </header>

      <section id="feed" className="scroll-mt-24">
        <AnnouncementsFeed announcements={data.announcements || []} labels={labels} />
      </section>
    </div>
  );
}
