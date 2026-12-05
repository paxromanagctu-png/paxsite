// Past Executives page markup. Pure: renders from `content` (editable text) and `data` (terms).
// Section ids must match the `anchor` of each group in lib/content/definitions/past-executives.js.
import Link from "next/link";
import PersonCard from "./parts/PersonCard";

export default function PastExecutivesView({ content: c, data = {} }) {
  const terms = data.terms || [];
  const label = c["past-executives.list.termLabel"];

  return (
    <div className="flex-grow pt-32 pb-24 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">
      <header id="header" className="text-center mb-stack-lg scroll-mt-24">
        <Link href="/about" className="inline-flex items-center gap-1 text-secondary hover:text-primary font-label-md text-label-md uppercase tracking-wider mb-stack-sm">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          {c["past-executives.header.back"]}
        </Link>
        <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">
          {c["past-executives.header.heading"]}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto whitespace-pre-line">{c["past-executives.header.body"]}</p>
      </header>

      <div id="terms" className="space-y-stack-lg scroll-mt-24">
        {terms.length === 0 ? (
          <p className="text-center text-on-surface-variant whitespace-pre-line">{c["past-executives.list.empty"]}</p>
        ) : (
          terms.map(({ term, people }) => (
            <section key={term}>
              <h2 className="font-headline-md text-headline-md text-primary mb-stack-sm flex items-baseline gap-3">
                {label && <span className="font-label-md text-label-md uppercase tracking-wider text-secondary">{label}</span>}
                {term}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
                {people.map((p) => (
                  <PersonCard key={p.id} person={p} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
