// "Page not found" (404) screen. Pure: renders from `content` (editable text).
import Link from "next/link";

export default function NotFoundView({ content: c }) {
  return (
    <section id="not-found" className="min-h-[70vh] flex items-center justify-center px-container-padding-mobile py-stack-lg bg-background">
      <div className="max-w-lg text-center">
        <span className="mx-auto w-20 h-20 rounded-full bg-secondary/10 text-secondary flex items-center justify-center mb-stack-md">
          <span className="material-symbols-outlined text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            explore_off
          </span>
        </span>
        <span className="inline-block px-4 py-1 mb-stack-sm rounded-full bg-secondary/10 text-secondary font-label-md text-label-md border border-secondary/30">
          {c["system-pages.notFound.badge"]}
        </span>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">{c["system-pages.notFound.heading"]}</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-md whitespace-pre-line">{c["system-pages.notFound.body"]}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:bg-primary/90">
            <span className="material-symbols-outlined text-[20px]">home</span>
            {c["system-pages.notFound.homeButton"]}
          </Link>
          <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 border border-primary text-primary rounded-full font-label-md text-label-md hover:bg-primary/5">
            {c["system-pages.notFound.contactButton"]}
          </Link>
        </div>
      </div>
    </section>
  );
}
