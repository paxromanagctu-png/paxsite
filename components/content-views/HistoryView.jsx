// Our History page markup. Pure: renders from `content` (editable text) and `data` (approved entries).
// Section ids must match the `anchor` of each group in lib/content/definitions/history.js.
import Link from "next/link";
import TimelineEntry from "./parts/TimelineEntry";

export default function HistoryView({ content: c, data = {} }) {
  const entries = data.entries || [];

  return (
    <div className="flex-grow pt-32 pb-24 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">
      <header id="header" className="text-center mb-stack-lg md:mb-24 scroll-mt-24">
        <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">
          {c["history.header.heading"]}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto whitespace-pre-line">{c["history.header.body"]}</p>
      </header>

      {entries.length === 0 ? (
        <p className="text-center text-on-surface-variant mb-32 whitespace-pre-line">{c["history.timeline.empty"]}</p>
      ) : (
        <section className="relative mb-32 timeline-line">
          {entries.map((entry, i) => (
            <TimelineEntry key={entry.id} entry={entry} index={i} />
          ))}
        </section>
      )}

      <section id="share" className="max-w-4xl mx-auto scroll-mt-24">
        <div className="relative bg-primary rounded-[24px] overflow-hidden shadow-[0px_10px_30px_rgba(26,43,76,0.12)]">
          <span className="material-symbols-outlined absolute -right-12 -bottom-12 text-[200px] text-primary-container opacity-30 select-none">church</span>
          <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <h2 className="font-headline-md text-headline-md text-on-primary mb-2">{c["history.cta.heading"]}</h2>
              <p className="font-body-md text-body-md text-on-primary-container max-w-lg whitespace-pre-line">{c["history.cta.body"]}</p>
            </div>
            <Link
              href="/about/history/share"
              className="shrink-0 bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-secondary hover:text-on-secondary transition-all active:scale-95 shadow-md flex items-center gap-2"
            >
              <span>{c["history.cta.button"]}</span>
              <span className="material-symbols-outlined text-[18px]">edit_document</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
