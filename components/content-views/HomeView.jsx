// Home page markup. Pure: renders from `content` (editable text) and `data` (records).
// Used by the live page (app/(site)/page.jsx) and the admin preview, so they always match.
// Section ids must match the `anchor` of each group in lib/content/definitions/home.js.
import Link from "next/link";
import HeroSlideshow from "@/components/HeroSlideshow";
import { parseImageList, deliveryUrl, sizedUrl, sizedSrcSet } from "@/lib/content/images";

// Bento layout slots for up to five photos.
const PHOTO_SLOTS = ["col-span-2 row-span-2", "", "", "", "col-span-2"];

const CATEGORY_ICON = { EVENT: "event", RETREAT: "nature_people", MEETING: "groups", GENERAL: "campaign" };
const CATEGORY_LABEL = { EVENT: "Event", RETREAT: "Retreat", MEETING: "Meeting", GENERAL: "General" };

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" });
}

export default function HomeView({ content: c, data = {} }) {
  const announcements = data.announcements || [];
  const heroImages = parseImageList(c["home.hero.images"]);
  // Photos chosen in Content Management win; otherwise the newest gallery photos.
  const chosen = parseImageList(c["home.gallery.photos"]).map((src) => ({ publicId: src, src: deliveryUrl(src), caption: "" }));
  const photos = (chosen.length ? chosen : data.photos || []).slice(0, PHOTO_SLOTS.length);
  const [featured, ...others] = announcements;

  return (
    <div className="md:pt-0 pb-0 pt-0">
      {/* HERO */}
      <section
        id="hero"
        className="relative w-full min-h-[calc(100svh-5rem)] md:min-h-[calc(100svh-7rem)] flex items-center justify-center overflow-hidden px-container-padding-mobile md:px-container-padding-desktop py-stack-lg"
      >
        <div className="absolute inset-0 z-0">
          <HeroSlideshow images={heroImages} />
          {/* No tint: the photo shows in its own colours. The text carries its own shadow,
              and only the very bottom fades into the cream page. */}
          <div className="absolute inset-x-0 bottom-0 h-24 md:h-32 bg-gradient-to-t from-background to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-[1200px] w-full mx-auto flex flex-col items-center text-center gap-stack-md mt-12 md:mt-24">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-xl md:text-headline-xl text-on-tertiary [text-shadow:0_2px_4px_rgba(0,0,0,0.55),0_4px_24px_rgba(0,0,0,0.5)]">
            {c["home.hero.title"]}
          </h1>
          <p className="font-body-lg text-body-lg text-on-tertiary max-w-2xl font-medium whitespace-pre-line [text-shadow:0_1px_3px_rgba(0,0,0,0.7),0_2px_16px_rgba(0,0,0,0.55)]">
            {c["home.hero.subtitle"]}
          </p>
          <div className="mt-stack-sm flex flex-col sm:flex-row gap-4">
            <Link
              href="/login"
              className="bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full deep-shadow hover:bg-secondary hover:text-on-secondary transition-all active:scale-95 border border-secondary/20"
            >
              {c["home.hero.primaryCta"]}
            </Link>
            <Link
              href="/support-us"
              className="bg-black/25 border-2 border-surface-bright text-surface-bright font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full hover:bg-black/40 transition-colors backdrop-blur-sm"
            >
              {c["home.hero.secondaryCta"]}
            </Link>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section id="mission" className="w-full py-stack-lg my-stack-lg bg-surface-container-lowest">
        <div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
          <div className="space-y-stack-md">
            <div className="inline-flex items-center space-x-2 bg-secondary-container/20 px-4 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-secondary text-sm">church</span>
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">{c["home.mission.badge"]}</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">{c["home.mission.heading"]}</h2>
            <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line">{c["home.mission.paragraph1"]}</p>
            {c["home.mission.paragraph2"] && (
              <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line">{c["home.mission.paragraph2"]}</p>
            )}
            <div className="pt-stack-sm">
              <Link
                className="text-primary font-label-md text-label-md uppercase tracking-wider border-b-2 border-primary pb-1 hover:text-secondary hover:border-secondary transition-colors inline-flex items-center"
                href="/about#leadership"
              >
                {c["home.mission.link"]}
                <span className="material-symbols-outlined ml-2 text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
          <div className="relative h-[400px] rounded-xl overflow-hidden soft-shadow group">
            <img
              loading="lazy"
              decoding="async"
              className="object-cover object-bottom w-full h-full transition-transform duration-700 ease-out group-hover:scale-110"
              alt="Pax Romana GCTU members at worship"
              src={sizedUrl(c["home.mission.image"], 1200)}
              srcSet={sizedSrcSet(c["home.mission.image"], [480, 800, 1200])}
              sizes="(min-width: 768px) 600px, 100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent"></div>
          </div>
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      <section
        id="announcements"
        className="w-full max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg my-stack-lg bg-surface-container-low rounded-xl soft-shadow border border-outline-variant/20"
      >
        <div className="flex justify-between items-end mb-stack-md">
          <div>
            <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-primary">{c["home.announcements.heading"]}</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{c["home.announcements.subheading"]}</p>
          </div>
          <Link
            href="/announcements"
            className="hidden md:inline-flex items-center gap-1 font-label-md text-label-md uppercase tracking-wider text-secondary hover:text-primary transition-colors"
          >
            {c["home.announcements.seeAll"]} <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>

        {announcements.length === 0 ? (
          <div className="text-center py-stack-lg">
            <span className="material-symbols-outlined text-[40px] text-outline mb-2">campaign</span>
            <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line max-w-md mx-auto">{c["home.announcements.empty"]}</p>
          </div>
        ) : (
          <div className={`grid grid-cols-1 gap-stack-md ${others.length ? "md:grid-cols-3" : ""}`}>
            <article
              className={`bg-primary-container rounded-xl soft-shadow overflow-hidden flex flex-col group hover:-translate-y-1 transition-transform relative ${others.length ? "md:col-span-2" : ""}`}
            >
              <div
                className="absolute inset-0 opacity-10"
                style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px" }}
              ></div>
              <div className="relative p-6 md:p-8 flex-grow flex flex-col">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-block px-3 py-1 bg-secondary-container text-on-secondary-container font-label-md uppercase tracking-wide rounded-full text-[10px]">
                    {featured.isUrgent ? "Urgent" : "Latest"}
                  </span>
                  <span className="inline-block px-3 py-1 bg-on-primary/10 text-on-primary font-label-md uppercase tracking-wide rounded-full text-[10px]">
                    {CATEGORY_LABEL[featured.category] || "General"}
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm md:text-headline-md text-on-primary mb-3">{featured.title}</h3>
                <p className="font-body-md text-body-md text-on-primary-container line-clamp-4 whitespace-pre-line mb-4">{featured.body}</p>
                {featured.links?.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-4">
                    {featured.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary-fixed hover:underline">
                        {l.label || "Open the link"} <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                      </a>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 text-on-primary/70 font-body-sm text-body-sm mt-auto pt-4 border-t border-on-primary/10">
                  <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                  <span>{formatDate(featured.createdAt)}</span>
                </div>
              </div>
            </article>

            {others.length > 0 && (
              <div className="flex flex-col gap-stack-md">
                {others.map((a) => (
                  <article
                    key={a.id}
                    className="bg-surface rounded-xl soft-shadow p-4 md:p-6 flex-1 flex flex-col border border-outline-variant/10 hover:border-secondary/30 transition-colors group"
                  >
                    <h3 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors">{a.title}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 mb-4 whitespace-pre-line">{a.body}</p>
                    {a.links?.length > 0 && (
                      <div className="-mt-2 mb-4 flex flex-wrap gap-4">
                        {a.links.map((l) => (
                          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary hover:underline">
                            {l.label || "Open the link"} <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                          </a>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-primary/70 font-body-sm text-body-sm mt-auto pt-3 border-t border-outline-variant/10">
                      <span className="material-symbols-outlined text-[16px]">{CATEGORY_ICON[a.category] || "campaign"}</span>
                      <span>{formatDate(a.createdAt)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 text-center md:hidden">
          <Link
            href="/announcements"
            className="w-full block text-center py-3 border-2 border-primary text-primary font-label-md text-label-md uppercase tracking-wider rounded-lg active:bg-primary-container transition-colors"
          >
            {c["home.announcements.seeAll"]}
          </Link>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="w-full py-stack-lg my-stack-lg bg-surface">
        <div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <div className="flex flex-col items-center text-center mb-stack-md">
            <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-primary">{c["home.gallery.heading"]}</h2>
            <div className="w-12 h-1 bg-secondary rounded-full mt-2 mb-4"></div>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl whitespace-pre-line">{c["home.gallery.subheading"]}</p>
          </div>
          {photos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 auto-rows-[150px] md:auto-rows-[200px]">
            {photos.map((photo, i) => (
              <div key={photo.publicId} className={`${PHOTO_SLOTS[i]} rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow`}>
                <img
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  alt={photo.caption || photo.eventName || "Pax Romana GCTU fellowship"}
                  src={sizedUrl(photo.src, 800)}
                  srcSet={sizedSrcSet(photo.src, [400, 800, 1200])}
                  sizes={i === 0 ? "(min-width: 768px) 800px, 100vw" : "(min-width: 768px) 400px, 50vw"}
                  loading="lazy"
                  decoding="async"
                />
                {i === 0 && <div className="absolute inset-0 bg-primary/20 group-hover:bg-transparent transition-colors duration-500"></div>}
              </div>
            ))}
          </div>
          )}
          <div className="mt-stack-md flex justify-center">
            <Link
              href="/gallery"
              className="flex items-center gap-2 bg-surface text-primary border border-primary/20 font-label-md text-label-md uppercase tracking-wider px-6 py-3 rounded-full hover:bg-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">photo_library</span>
              {c["home.gallery.button"]}
            </Link>
          </div>
        </div>
      </section>

      {/* SUPPORT */}
      <section id="support" className="w-full relative py-20 px-container-padding-mobile md:px-container-padding-desktop overflow-hidden mt-stack-lg">
        <div className="absolute inset-0 bg-primary-container"></div>
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px" }}
        ></div>
        <div className="relative z-10 max-w-[800px] mx-auto text-center flex flex-col items-center gap-stack-md">
          <span className="material-symbols-outlined text-secondary text-[48px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            volunteer_activism
          </span>
          <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-on-primary">{c["home.support.heading"]}</h2>
          <p className="font-body-lg text-body-lg text-on-primary-container max-w-xl whitespace-pre-line">{c["home.support.body"]}</p>
          <Link
            href="/support-us"
            className="mt-4 inline-block bg-secondary text-on-secondary font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full deep-shadow hover:bg-secondary-fixed-dim transition-transform active:scale-95"
          >
            {c["home.support.button"]}
          </Link>
        </div>
      </section>
    </div>
  );
}
