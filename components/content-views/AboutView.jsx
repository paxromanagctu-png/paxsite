// About Us page markup. Pure: renders from `content` (editable text) and `data` (executives).
// Section ids must match the `anchor` of each group in lib/content/definitions/about.js.
import Link from "next/link";
import ExecutiveCard from "./parts/ExecutiveCard";

const VALUE_ICONS = ["cruelty_free", "group", "volunteer_activism", "eco"];

// People sections are hidden on the live site while empty; the admin preview
// shows a note in their place so the text can still be edited.
function PeopleSection({ id, heading, intro, people, preview, emptyNote }) {
  if (people.length === 0 && !preview) return null;
  return (
    <section id={id} className="py-stack-lg scroll-mt-24">
      <h2 className="font-headline-md text-headline-md text-primary mb-stack-sm text-center">{heading}</h2>
      {intro && <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mx-auto text-center mb-stack-md whitespace-pre-line">{intro}</p>}
      {people.length === 0 ? (
        <p className="text-center text-outline font-body-sm text-body-sm border-2 border-dashed border-outline-variant rounded-card p-stack-md">{emptyNote}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mt-stack-md">
          {people.map((p) => (
            <ExecutiveCard key={p.id} exec={{ name: p.name, position: p.term ? `${p.role} · ${p.term}` : p.role, photoUrl: p.photoUrl, quote: p.bio }} />
          ))}
        </div>
      )}
    </section>
  );
}

function CtaCard({ id, href, heading, link }) {
  return (
    <Link
      id={id}
      href={href}
      className="block bg-primary-container rounded-card p-stack-md text-center shadow-low hover:shadow-high transition-shadow duration-300 group scroll-mt-24"
    >
      <p className="font-headline-sm text-headline-sm text-on-primary-container mb-base">{heading}</p>
      <div className="inline-flex items-center text-secondary-fixed font-label-md text-label-md uppercase tracking-wider group-hover:text-secondary-fixed-dim transition-colors">
        {link}
        <span className="material-symbols-outlined ml-2 transform group-hover:translate-x-1 transition-transform">arrow_forward</span>
      </div>
    </Link>
  );
}

export default function AboutView({ content: c, data = {}, preview = false }) {
  const executives = data.executives || [];
  const patrons = data.patrons || [];
  const keyPeople = data.keyPeople || [];
  const showPast = data.pastExecutiveCount > 0 || preview;

  return (
    <div className="flex-grow pt-[104px] pb-stack-lg max-w-[1200px] mx-auto w-full px-container-padding-mobile md:px-container-padding-desktop">
      <section id="intro" className="py-stack-lg text-center flex flex-col items-center scroll-mt-24">
        <span className="material-symbols-outlined text-secondary opacity-50 text-[48px] mb-stack-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
          church
        </span>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-md max-w-2xl">
          {c["about.intro.heading"]}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed whitespace-pre-line">{c["about.intro.body"]}</p>
      </section>

      <section id="values" className="py-stack-lg scroll-mt-24">
        <h2 className="font-headline-md text-headline-md text-primary mb-stack-md text-center">{c["about.values.heading"]}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {VALUE_ICONS.map((icon, i) => (
            <div
              key={icon}
              className="bg-surface-container-lowest rounded-card p-stack-md shadow-low flex flex-col items-center text-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="material-symbols-outlined text-[100px] text-secondary">{icon}</span>
              </div>
              <div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-stack-sm">
                <span className="material-symbols-outlined text-primary text-[32px]">{icon}</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-base">{c[`about.values.value${i + 1}Title`]}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">{c[`about.values.value${i + 1}Body`]}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="leadership" className="py-stack-lg scroll-mt-24">
        <h2 className="font-headline-md text-headline-md text-primary mb-stack-md text-center">{c["about.leadership.heading"]}</h2>

        {executives.length === 0 ? (
          <p className="text-center text-on-surface-variant whitespace-pre-line">{c["about.leadership.empty"]}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {executives.map((exec) => (
              <ExecutiveCard key={exec.id} exec={exec} />
            ))}
          </div>
        )}
      </section>

      <PeopleSection
        id="patrons"
        heading={c["about.patrons.heading"]}
        intro={c["about.patrons.intro"]}
        people={patrons}
        preview={preview}
        emptyNote="Hidden on the live site until you add patrons in Content Management → People."
      />

      <PeopleSection
        id="key-people"
        heading={c["about.keyPeople.heading"]}
        intro={c["about.keyPeople.intro"]}
        people={keyPeople}
        preview={preview}
        emptyNote="Hidden on the live site until you add key people in Content Management → People."
      />

      <section className={`py-stack-md mb-stack-lg grid grid-cols-1 gap-gutter ${showPast ? "md:grid-cols-2" : ""}`}>
        <CtaCard id="history-cta" href="/about/history" heading={c["about.history.heading"]} link={c["about.history.link"]} />
        {showPast && <CtaCard id="past-cta" href="/about/past-executives" heading={c["about.pastCta.heading"]} link={c["about.pastCta.link"]} />}
      </section>
    </div>
  );
}
