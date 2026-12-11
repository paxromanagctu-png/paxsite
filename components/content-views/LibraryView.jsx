// Spiritual Library page markup. Pure: renders from `content` (editable text).
// Section ids must match the `anchor` of each group in lib/content/definitions/library.js.
import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";
import { sizedUrl, sizedSrcSet } from "@/lib/content/images";

const CARD_ICONS = ["volunteer_activism", "auto_stories", "music_note", "groups"];

const isExternal = (href) => /^https:\/\//i.test(href);

/** Internal links use <Link>; other websites open in a new tab with an "open in new" icon. */
function SmartLink({ href, className, children }) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default function LibraryView({ content: c }) {
  return (
    <>
      {/* Hero */}
      <div id="hero" className="bg-surface-container-low border-b border-outline-variant/30 mb-stack-lg scroll-mt-24">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg md:py-20 grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
          <div>
            <span className="inline-block px-4 py-1 mb-stack-sm rounded-full bg-secondary/10 text-secondary font-label-md text-label-md border border-secondary/30">
              {c["library.hero.badge"]}
            </span>
            <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">
              {c["library.hero.heading"]}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl whitespace-pre-line">{c["library.hero.body"]}</p>
          </div>
          <div className="relative h-56 md:h-80 rounded-2xl bg-primary overflow-hidden flex items-center justify-center shadow-[0px_10px_30px_rgba(26,43,76,0.15)]">
            <img fetchPriority="high" src={sizedUrl(c["library.hero.image"], 1200)} srcSet={sizedSrcSet(c["library.hero.image"], [480, 800, 1200])} sizes="(min-width: 768px) 600px, 100vw" alt="" className="absolute inset-0 w-full h-full object-cover" />
            <span className="material-symbols-outlined relative z-10 text-[140px] text-secondary/40" style={{ fontVariationSettings: "'FILL' 1" }}>
              auto_stories
            </span>
          </div>
        </div>
      </div>

      {/* Collections */}
      <section id="collections" className="py-stack-lg bg-background scroll-mt-24">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-md">
            {c["library.cards.heading"]}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {CARD_ICONS.map((icon, i) => {
              const n = i + 1;
              const href = c[`library.cards.card${n}Link`];
              return (
                <div
                  key={n}
                  className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-variant group hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300"
                >
                  <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-stack-md text-secondary">
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {icon}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-primary mb-stack-sm">{c[`library.cards.card${n}Title`]}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant flex-grow mb-stack-md whitespace-pre-line">{c[`library.cards.card${n}Body`]}</p>
                  <SmartLink
                    href={href}
                    className="inline-flex items-center text-primary font-label-md text-label-md group-hover:text-secondary transition-colors mt-auto"
                  >
                    {c["library.cards.linkLabel"]}
                    <span className="material-symbols-outlined ml-1 text-sm">{isExternal(href) ? "open_in_new" : "arrow_forward"}</span>
                  </SmartLink>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Legion of Mary */}
      <section id="legion-of-mary" className="py-stack-lg bg-surface-container-low scroll-mt-24">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <div className="text-center mb-stack-lg max-w-3xl mx-auto">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">
              {c["library.legion.heading"]}
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line">{c["library.legion.body"]}</p>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm p-stack-lg md:p-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-stack-md">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    groups
                  </span>
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-primary mb-1">{c["library.legion.boxTitle"]}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{c["library.legion.boxBody"]}</p>
                </div>
              </div>
              <SmartLink
                href={c["library.legion.buttonUrl"]}
                className="bg-primary hover:bg-primary/90 text-on-primary px-6 py-3 rounded-lg font-label-md text-label-md transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
              >
                {c["library.legion.button"]}
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              </SmartLink>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-stack-md">
              {[1, 2, 3, 4].map((n) => (
                <SmartLink
                  key={n}
                  href={c[`library.legion.link${n}Url`]}
                  className="bg-surface-container-lowest border border-surface-variant rounded-lg px-4 py-3 text-center font-label-md text-label-md text-primary hover:text-secondary hover:border-secondary/40 transition-colors"
                >
                  {c[`library.legion.link${n}Label`]}
                </SmartLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured reading */}
      <section id="featured" className="py-stack-lg bg-surface-container-low scroll-mt-24">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <div className="bg-surface-container-lowest rounded-xl shadow-[0px_10px_30px_rgba(26,43,76,0.12)] overflow-hidden flex flex-col md:flex-row items-stretch">
            <div className="w-full md:w-2/5 min-h-[300px] relative bg-primary flex items-center justify-center">
              {c["library.featured.image"] ? (
                <img loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" alt={c["library.featured.title"]} src={sizedUrl(c["library.featured.image"], 800)} srcSet={sizedSrcSet(c["library.featured.image"], [480, 800])} sizes="(min-width: 768px) 520px, 100vw" />
              ) : (
                <span className="material-symbols-outlined text-[120px] text-secondary-fixed/60" style={{ fontVariationSettings: "'FILL' 1" }}>
                  menu_book
                </span>
              )}
            </div>
            <div className="w-full md:w-3/5 p-stack-lg md:p-12 flex flex-col justify-center">
              <span className="inline-block px-3 py-1 mb-stack-sm rounded-full bg-secondary/10 text-secondary font-label-md text-label-md w-fit">
                {c["library.featured.badge"]}
              </span>
              <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">
                {c["library.featured.title"]}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-stack-md max-w-xl whitespace-pre-line">{c["library.featured.body"]}</p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/library/confess"
                  className="bg-primary hover:bg-primary/90 text-on-primary px-6 py-3 rounded-lg font-label-md text-label-md transition-colors shadow-sm flex items-center"
                >
                  <span className="material-symbols-outlined mr-2 text-sm">menu_book</span> {c["library.featured.readLabel"]}
                </Link>
                <a
                  href="/assets/confess.pdf"
                  download
                  className="border border-primary text-primary hover:bg-primary/5 px-6 py-3 rounded-lg font-label-md text-label-md transition-colors flex items-center"
                >
                  <span className="material-symbols-outlined mr-2 text-sm">download</span> {c["library.featured.downloadLabel"]}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section id="newsletter" className="py-stack-lg bg-background scroll-mt-24">
        <div className="max-w-4xl mx-auto px-container-padding-mobile md:px-container-padding-desktop text-center">
          <div className="bg-primary-container rounded-xl p-stack-lg md:p-16 shadow-[0px_10px_30px_rgba(26,43,76,0.12)] relative overflow-hidden">
            <span className="material-symbols-outlined absolute -bottom-10 -right-10 text-[200px] text-white opacity-5">mail</span>
            <h2 className="font-headline-md text-headline-md text-on-primary-container mb-stack-sm relative z-10">{c["library.newsletter.heading"]}</h2>
            <p className="font-body-md text-body-md text-on-primary-container/80 mb-stack-md max-w-lg mx-auto relative z-10 whitespace-pre-line">
              {c["library.newsletter.body"]}
            </p>
            <NewsletterForm
              labels={{
                placeholder: c["library.newsletter.placeholder"],
                button: c["library.newsletter.button"],
                success: c["library.newsletter.success"],
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
