// One milestone on the Our History timeline (alternating sides by `index`).
// Must sit inside a `relative timeline-line` container. Also used by the admin editor's preview.
import { sizedUrl, sizedSrcSet } from "@/lib/content/images";

function EntryText({ entry }) {
  return (
    <>
      <h3 className="font-headline-md text-headline-md text-primary mb-2">{entry.title}</h3>
      <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-line">{entry.body}</p>
      {entry.submittedBy && <p className="mt-2 font-body-sm text-body-sm text-secondary italic">— {entry.submittedBy}</p>}
    </>
  );
}

export default function TimelineEntry({ entry, index = 0 }) {
  const isEven = index % 2 === 0;
  return (
    <div data-reveal className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between mb-stack-lg md:mb-24 group">
      <div className="absolute left-6 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary md:hidden z-20 border-4 border-background"></div>

      <div
        className={`w-full md:w-[45%] pl-12 md:pl-0 ${
          isEven
            ? "md:text-right pr-0 md:pr-12 order-2 md:order-1"
            : "md:pl-12 order-1 md:order-1 flex flex-col md:flex-row md:items-center md:justify-end gap-6"
        } mt-4 md:mt-0`}
      >
        {isEven ? (
          <EntryText entry={entry} />
        ) : (
          <>
            <div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20 text-right w-full md:w-auto">
              {entry.year}
            </div>
            {entry.photoUrl && (
              <img
                loading="lazy"
                decoding="async"
                className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant ml-auto"
                src={sizedUrl(entry.photoUrl, 600)} srcSet={sizedSrcSet(entry.photoUrl, [300, 600])} sizes="300px"
                alt={entry.title}
              />
            )}
          </>
        )}
      </div>

      <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high border-4 border-secondary items-center justify-center z-20 shadow-sm">
        <div className="w-2 h-2 bg-secondary rounded-full"></div>
      </div>

      <div
        className={`w-full md:w-[45%] pl-12 ${
          isEven ? "md:pl-12 order-1 md:order-2 flex flex-col md:flex-row md:items-center gap-6" : "md:pl-12 order-2 md:order-2 mt-4 md:mt-0"
        }`}
      >
        {isEven ? (
          <>
            <div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20">{entry.year}</div>
            {entry.photoUrl && (
              <img
                loading="lazy"
                decoding="async"
                className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant"
                src={sizedUrl(entry.photoUrl, 600)} srcSet={sizedSrcSet(entry.photoUrl, [300, 600])} sizes="300px"
                alt={entry.title}
              />
            )}
          </>
        ) : (
          <EntryText entry={entry} />
        )}
      </div>
    </div>
  );
}
