export const metadata = { title: "Content Management" };
import Link from "next/link";
import prisma from "@/lib/prisma";
import { PAGE_ROADMAP, getDefinition, isRegistered } from "@/lib/content/definitions";

function SectionHeader({ icon, title, description }) {
  return (
    <div className="flex items-start gap-3 mb-stack-sm">
      <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-primary">{icon}</span>
      </div>
      <div>
        <h3 className="text-headline-sm font-headline-sm text-primary">{title}</h3>
        <p className="text-body-sm font-body-sm text-on-surface-variant">{description}</p>
      </div>
    </div>
  );
}

export default async function Page() {
  const [photoCount, albumCount, executiveCount, historyCount, pendingHistory, peopleCount, contentKeys] = await Promise.all([
    prisma.galleryPhoto.count(),
    prisma.galleryAlbum.count(),
    prisma.executive.count(),
    prisma.historyEntry.count({ where: { status: "APPROVED" } }),
    prisma.historyEntry.count({ where: { status: "PENDING" } }),
    prisma.societyPerson.count(),
    prisma.siteContent.findMany({ select: { key: true } }),
  ]);

  const overrideCounts = {};
  for (const { key } of contentKeys) {
    const slug = key.split(".")[0];
    overrideCounts[slug] = (overrideCounts[slug] || 0) + 1;
  }

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-lg">
        <h2 className="text-headline-xl font-headline-xl text-primary mb-2 hidden md:block">Content Management</h2>
        <h2 className="text-headline-lg-mobile font-headline-lg-mobile text-primary mb-2 md:hidden">Content Mgmt</h2>
        <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl">
          Everything visitors see on the website, in one place — page text, structured content, and how you reach students by email or SMS.
        </p>
      </header>

      {/* ZONE 1 — Page Text */}
      <section className="mb-stack-lg">
        <SectionHeader
          icon="edit_note"
          title="Page Text"
          description="The words on every public page — editable with a live preview before anything goes out."
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {PAGE_ROADMAP.map((item) =>
            isRegistered(item.slug) ? (
              <Link
                key={item.slug}
                href={`/portal/admin/content/pages/${item.slug}`}
                className="relative bg-surface-container-lowest rounded-xl p-5 border border-surface-container soft-shadow hover:border-secondary/40 hover:-translate-y-0.5 transition-all group"
              >
                <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wide font-label-md text-on-secondary-container bg-secondary-container/60 px-2 py-0.5 rounded-full">
                  {overrideCounts[item.slug] ? `${overrideCounts[item.slug]} edited` : "Original"}
                </span>
                <div className="w-9 h-9 rounded-full bg-primary-container/10 flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-primary text-[20px]">{item.icon}</span>
                </div>
                <p className="text-label-md font-label-md text-on-surface flex items-center gap-1">
                  {item.name}
                  <span className="material-symbols-outlined text-[16px] text-primary group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </p>
                <p className="text-[12px] text-on-surface-variant mt-1">{getDefinition(item.slug).groups.reduce((n, g) => n + g.fields.length, 0)} fields</p>
              </Link>
            ) : (
              <div
                key={item.slug}
                className="relative bg-surface-container-lowest rounded-xl p-5 border border-dashed border-surface-dim opacity-70 cursor-not-allowed select-none"
              >
                <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wide font-label-md text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full">
                  Coming soon
                </span>
                <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-on-surface-variant text-[20px]">{item.icon}</span>
                </div>
                <p className="text-label-md font-label-md text-on-surface">{item.name}</p>
              </div>
            ),
          )}
        </div>
      </section>

      {/* ZONE 2 — Structured Content */}
      <section className="mb-stack-lg">
        <SectionHeader
          icon="dashboard_customize"
          title="Structured Content"
          description="Executives, patrons and other people, history milestones and photos — each with its own record, not free text."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {/* Executives */}
          <div className="bg-surface-container-lowest rounded-xl p-6 soft-shadow flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[64px] text-secondary">groups</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">groups</span>
                </div>
                <h3 className="text-headline-sm font-headline-sm text-primary">Executives</h3>
              </div>
              <p className="text-body-sm font-body-sm text-on-surface-variant mb-6 relative z-10">Names, roles, photos, and quotes for the current council.</p>
            </div>
            <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim"></span>
                <span className="text-label-md font-label-md text-on-surface">
                  {executiveCount} {executiveCount === 1 ? "Executive" : "Executives"}
                </span>
              </div>
              <Link
                href="/portal/admin/content/executives"
                className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn"
              >
                Manage
                <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>
          </div>

          {/* History */}
          <div className="bg-surface-container-lowest rounded-xl p-6 soft-shadow flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[64px] text-secondary">timeline</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary">timeline</span>
                </div>
                <h3 className="text-headline-sm font-headline-sm text-primary">History Timeline</h3>
              </div>
              <p className="text-body-sm font-body-sm text-on-surface-variant mb-6 relative z-10">Milestones, photos, and alumni-submitted reflections.</p>
            </div>
            <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim"></span>
                <span className="text-label-md font-label-md text-on-surface">
                  {historyCount} {historyCount === 1 ? "Milestone" : "Milestones"}
                </span>
                {pendingHistory > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[12px] font-label-md">
                    {pendingHistory} to review
                  </span>
                )}
              </div>
              <Link
                href="/portal/admin/content/history"
                className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn"
              >
                Manage
                <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>
          </div>

          {/* Gallery */}
          <div className="bg-surface-container-lowest rounded-xl p-0 soft-shadow flex flex-col h-full border border-surface-container overflow-hidden group">
            <div className="h-24 bg-surface-variant relative overflow-hidden">
              <div
                className="bg-cover bg-center w-full h-full opacity-80 group-hover:scale-105 transition-transform duration-500"
                style={{
                  backgroundImage: "url('https://res.cloudinary.com/kt01xwkt/image/upload/f_auto,q_auto/v1786388007/IMG_3502_riebrr.heic')",
                }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest to-transparent"></div>
            </div>
            <div className="p-6 pt-0 flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-2 -mt-7 relative z-10">
                <div className="w-9 h-9 rounded-full bg-surface-container-lowest shadow-sm flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]">photo_library</span>
                </div>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary mb-2">Gallery</h3>
              <p className="text-body-sm font-body-sm text-on-surface-variant mb-6">Event photos, organized by album.</p>
              <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4">
                <span className="text-label-md font-label-md text-on-surface">
                  {photoCount} {photoCount === 1 ? "Photo" : "Photos"} ({albumCount} {albumCount === 1 ? "Album" : "Albums"})
                </span>
                <Link
                  href="/portal/admin/content/gallery"
                  className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn shrink-0"
                >
                  Manage
                  <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>

          {/* People: patrons, past executives, key people */}
          <div className="bg-surface-container-lowest rounded-xl p-6 soft-shadow flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[64px] text-tertiary">diversity_3</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-tertiary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-tertiary">diversity_3</span>
                </div>
                <h3 className="text-headline-sm font-headline-sm text-primary">People</h3>
              </div>
              <p className="text-body-sm font-body-sm text-on-surface-variant mb-6 relative z-10">
                Patrons, past executives and other key people of the society, with photos.
              </p>
            </div>
            <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim"></span>
                <span className="text-label-md font-label-md text-on-surface">
                  {peopleCount} {peopleCount === 1 ? "Person" : "People"}
                </span>
              </div>
              <Link
                href="/portal/admin/content/people"
                className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn"
              >
                Manage
                <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ZONE 3 — Communications */}
      <section>
        <SectionHeader
          icon="forum"
          title="Communications"
          description="Publish updates and reach students directly — SMS for urgent news, email for everything else."
        />
        <Link
          href="/portal/admin/announcements"
          className="block bg-primary-container text-on-primary-container rounded-xl p-6 shadow-[0px_10px_30px_rgba(26,43,76,0.12)] relative overflow-hidden group hover:shadow-[0px_14px_36px_rgba(26,43,76,0.18)] transition-shadow"
        >
          <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-[140px] text-on-primary opacity-10">campaign</span>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-headline-sm font-headline-sm text-on-primary mb-1">Announcements</h3>
              <p className="text-body-sm font-body-sm text-on-primary-container/80 max-w-md">
                Compose an update, preview it as a public card, email, or SMS — then publish and send, with a live balance check so a low Arkesel balance never
                catches you off guard.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 bg-on-primary/10 group-hover:bg-on-primary/20 transition-colors text-on-primary font-label-md text-label-md px-5 py-2.5 rounded-lg shrink-0">
              Open
              <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
