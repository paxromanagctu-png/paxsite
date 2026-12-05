// Privacy Policy markup. Pure: renders from `content` (editable text).
// Section ids must match the `anchor` of each group in lib/content/definitions/privacy.js.
import Link from "next/link";
import { PRIVACY_SECTIONS } from "@/lib/content/definitions/privacy";

export default function PrivacyView({ content: c }) {
  const sections = Array.from({ length: PRIVACY_SECTIONS }, (_, i) => i + 1);
  return (
    <>
      <div id="hero" className="bg-surface-container-low border-b border-outline-variant/30 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg md:py-20">
          <span className="w-12 h-12 rounded-full bg-secondary/10 text-secondary flex items-center justify-center mb-stack-sm">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              shield_person
            </span>
          </span>
          <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-2">{c["privacy.hero.heading"]}</h1>
          <p className="font-label-md text-label-md text-on-surface-variant mb-stack-sm">{c["privacy.hero.updated"]}</p>
          <p className="font-body-lg text-body-lg text-on-surface-variant whitespace-pre-line">{c["privacy.hero.body"]}</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg">
        <nav aria-label="On this page" className="mb-stack-lg rounded-xl border border-surface-variant bg-surface-container-lowest p-5">
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1 font-body-sm text-body-sm list-decimal list-inside text-on-surface-variant">
            {sections.map((n) => (
              <li key={n}>
                <a href={`#section-${n}`} className="text-primary hover:text-secondary hover:underline">
                  {c[`privacy.s${n}.heading`]}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-stack-md">
          {sections.map((n) => (
            <section key={n} id={`section-${n}`} className="scroll-mt-24">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-2">
                <span className="text-secondary mr-2">{n}.</span>
                {c[`privacy.s${n}.heading`]}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line leading-relaxed">{c[`privacy.s${n}.body`]}</p>
            </section>
          ))}
        </div>

        <p id="closing" className="mt-stack-lg pt-stack-md scroll-mt-24 border-t border-surface-variant font-body-sm text-body-sm text-on-surface-variant">
          <Link href="/contact" className="inline-flex items-center gap-1 text-primary font-label-md text-label-md hover:text-secondary">
            <span className="material-symbols-outlined text-[18px]">mail</span>
            {c["privacy.closing.link"]}
          </Link>
        </p>
      </div>
    </>
  );
}
