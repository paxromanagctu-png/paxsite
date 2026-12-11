import { unstable_cache } from "next/cache";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/library/daily-prayers",
  "Daily Prayers & Readings",
  "Today's Mass readings and daily prayers, updated every day, from the Pax Romana GCTU spiritual library.",
);
export const dynamic = "force-dynamic"; // the date is worked out on every visit…

function todayInAccra() {
  // Ghana is UTC+0 (no DST), but computing explicitly avoids any surprises
  // if this ever deploys to a server in a different timezone.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type)?.value;
  return { year: get("year"), month: get("month"), day: get("day") };
}

// …but each day's readings are fetched from the readings site once and then
// remembered (the address includes the date, so tomorrow is a new entry). Before,
// every visitor caused two calls to that site; under load the page took over a second.
// A failed fetch throws, so it isn't remembered and the next visitor tries again.
const fetchJson = unstable_cache(
  async (url) => {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (res.status === 404) return null; // no readings published for that day
    if (!res.ok) throw new Error(`readings ${res.status}`);
    return res.json();
  },
  ["daily-readings"],
  { revalidate: 60 * 60 * 24 },
);

async function getReadings(year, monthDay) {
  try {
    return await fetchJson(`https://cpbjr.github.io/catholic-readings-api/readings/${year}/${monthDay}.json`);
  } catch {
    return null;
  }
}

async function getCelebration(year, monthDay) {
  try {
    const data = await fetchJson(`https://cpbjr.github.io/catholic-readings-api/liturgical-calendar/${year}/${monthDay}.json`);
    return data?.celebration ?? null;
  } catch {
    return null;
  }
}

function ReadingRow({ label, citation }) {
  if (!citation) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 py-3 border-b border-surface-variant last:border-b-0">
      <span className="font-label-md text-label-md text-secondary uppercase tracking-wider shrink-0 sm:w-40">
        {label}
      </span>
      <span className="font-body-md text-body-md text-on-surface">{citation}</span>
    </div>
  );
}

export default async function Page() {
  const { year, month, day } = todayInAccra();
  const monthDay = `${month}-${day}`;
  const displayDate = new Date(`${year}-${month}-${day}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const [readingsData, celebration] = await Promise.all([
    getReadings(year, monthDay),
    getCelebration(year, monthDay),
  ]);

  return (
    <>
      {/* Hero */}
      <div className="bg-primary pt-24 pb-24 md:pt-28 md:pb-28 rounded-b-[2rem] shadow-md mb-stack-lg flex items-center justify-center">
        <header className="px-container-padding-mobile md:px-container-padding-desktop text-center max-w-4xl mx-auto">
          <span className="inline-block px-4 py-1 mb-stack-sm rounded-full bg-secondary/20 text-secondary-container font-label-md text-label-md border border-secondary/30">
            {readingsData?.season ?? "Today"}
          </span>
          <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-on-primary mb-stack-sm">
            Daily Prayers &amp; Readings
          </h1>
          <p className="font-body-lg text-body-lg text-primary-fixed-dim max-w-2xl mx-auto">
            {displayDate}
          </p>
        </header>
      </div>

      <section className="py-stack-lg bg-background">
        <div className="max-w-3xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          {/* Celebration / Saint of the Day */}
          {celebration && (
            <div className="bg-surface-container-lowest rounded-xl border border-surface-variant shadow-[0px_4px_20px_rgba(26,43,76,0.06)] overflow-hidden mb-stack-lg flex flex-col sm:flex-row">
              {celebration.image && (
                <div className="sm:w-40 h-40 sm:h-auto shrink-0 relative">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={celebration.image}
                    alt={celebration.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6">
                <span className="inline-block px-3 py-1 mb-2 rounded-full bg-secondary/10 text-secondary font-label-md text-label-md">
                  {celebration.type}
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary mb-2">{celebration.name}</h2>
                {celebration.quote && (
                  <p className="font-body-sm text-body-sm text-on-surface-variant italic border-l-2 border-secondary pl-4 mb-3">
                    "{celebration.quote}"
                  </p>
                )}
                {celebration.description && (
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{celebration.description}</p>
                )}
              </div>
            </div>
          )}

          {/* Readings */}
          {readingsData ? (
            <div className="bg-surface-container-lowest rounded-xl border border-surface-variant shadow-[0px_4px_20px_rgba(26,43,76,0.06)] p-6 md:p-8">
              <h2 className="font-headline-sm text-headline-sm text-primary mb-4">Today's Mass Readings</h2>
              <div>
                <ReadingRow label="First Reading" citation={readingsData.readings?.firstReading} />
                <ReadingRow label="Psalm" citation={readingsData.readings?.psalm} />
                <ReadingRow label="Second Reading" citation={readingsData.readings?.secondReading} />
                <ReadingRow label="Gospel" citation={readingsData.readings?.gospel} />
              </div>
              {readingsData.usccbLink && (
                <a
                  href={readingsData.usccbLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-6 text-primary font-label-md text-label-md hover:text-secondary transition-colors"
                >
                  Read Full Text on USCCB
                  <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                </a>
              )}
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-xl border border-surface-variant p-8 text-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Couldn't load today's readings right now. Try the USCCB site directly:
              </p>
              <a
                href="https://bible.usccb.org/bible/readings"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 text-primary font-label-md text-label-md hover:text-secondary transition-colors"
              >
                bible.usccb.org/bible/readings
                <span className="material-symbols-outlined text-[18px]">open_in_new</span>
              </a>
            </div>
          )}
        </div>
      </section>
    </>
  );
}