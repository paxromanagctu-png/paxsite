import AnnouncementsFeed from "@/components/AnnouncementsFeed";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";

export const metadata = { title: "Announcements" };
export const dynamic = "force-dynamic";

// Every published announcement, including the ones for members only (which the
// public Announcements page leaves out). Labels come from Content → Announcements.
export default async function Page() {
  const [c, memberText, rows] = await Promise.all([
    getPageContent("announcements"),
    getPageContent("member-messages"),
    prisma.announcement.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: { id: true, title: true, body: true, category: true, isUrgent: true, audience: true, createdAt: true },
    }),
  ]);
  const announcements = rows.map((a) => ({ ...a, createdAt: a.createdAt.toISOString(), membersOnly: a.audience === "STUDENTS" }));
  const labels = {
    ALL: c["announcements.filters.all"],
    EVENT: c["announcements.filters.event"],
    RETREAT: c["announcements.filters.retreat"],
    MEETING: c["announcements.filters.meeting"],
    GENERAL: c["announcements.filters.general"],
    URGENT: c["announcements.filters.urgent"],
    MEMBERS: memberText["member-messages.portal.membersOnly"],
    emptyNone: c["announcements.empty.none"],
    emptyCategory: c["announcements.empty.category"],
  };

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[900px] mx-auto py-stack-lg space-y-stack-md">
        <header>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
            {c["announcements.header.heading"]}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl whitespace-pre-line">
            {memberText["member-messages.portal.announcementsBody"]}
          </p>
        </header>
        <AnnouncementsFeed announcements={announcements} labels={labels} />
      </div>
    </div>
  );
}
