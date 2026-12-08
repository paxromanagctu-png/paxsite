"use client";

// Category filter + list for the public Announcements page. Announcements arrive from
// the server (no loading state); filtering happens instantly in the browser.
import { useState } from "react";

const CATEGORIES = ["EVENT", "RETREAT", "MEETING", "GENERAL"];
const CATEGORY_BADGE = {
  EVENT: "bg-tertiary-container/40 text-on-tertiary-container",
  RETREAT: "bg-secondary-container/40 text-on-secondary-container",
  MEETING: "bg-surface-variant text-on-surface-variant",
  GENERAL: "bg-surface-container-highest text-on-surface",
};
const CATEGORY_BAR = {
  EVENT: "bg-tertiary/40 group-hover:bg-tertiary",
  RETREAT: "bg-secondary",
  MEETING: "bg-primary/40 group-hover:bg-primary",
  GENERAL: "bg-outline-variant group-hover:bg-outline",
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" });
}

/** labels: { ALL, EVENT, RETREAT, MEETING, GENERAL, URGENT, MEMBERS?, emptyNone, emptyCategory } */
export default function AnnouncementsFeed({ announcements, labels }) {
  const [active, setActive] = useState("ALL");
  const shown = active === "ALL" ? announcements : announcements.filter((a) => a.category === active);

  return (
    <>
      <div
        role="group"
        aria-label="Filter by category"
        className="flex overflow-x-auto hide-scrollbar space-x-3 mb-stack-md pb-2 -mx-container-padding-mobile px-container-padding-mobile md:mx-0 md:px-0"
      >
        {["ALL", ...CATEGORIES].map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={active === key}
            onClick={() => setActive(key)}
            className={`whitespace-nowrap px-5 py-2 rounded-full font-label-md text-label-md uppercase transition-transform active:scale-95 ${
              active === key
                ? "bg-primary text-on-primary shadow-sm"
                : "bg-surface-container-high text-on-surface hover:bg-surface-variant transition-colors duration-200"
            }`}
          >
            {labels[key]}
          </button>
        ))}
      </div>

      <div className="flex flex-col space-y-stack-sm" aria-live="polite">
        {shown.length === 0 ? (
          <div className="text-center py-stack-lg">
            <span className="material-symbols-outlined text-[40px] text-outline mb-2">campaign</span>
            <p className="text-on-surface-variant whitespace-pre-line max-w-md mx-auto">
              {announcements.length === 0 ? labels.emptyNone : labels.emptyCategory}
            </p>
          </div>
        ) : (
          shown.map((a) => (
            <article
              key={a.id}
              className="bg-surface-container-lowest rounded-xl p-6 soft-shadow hover:shadow-md transition-shadow duration-300 border border-outline-variant/20 relative overflow-hidden group"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 group-hover:w-2 transition-all duration-300 ${CATEGORY_BAR[a.category]}`}></div>
              <div className="flex justify-between items-start mb-4 pl-3 gap-3 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-block font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px] ${CATEGORY_BADGE[a.category]}`}>
                    {labels[a.category]}
                  </span>
                  {a.membersOnly && labels.MEMBERS && (
                    <span className="inline-block bg-primary/10 text-primary font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">
                      {labels.MEMBERS}
                    </span>
                  )}
                  {a.isUrgent && (
                    <span className="inline-block bg-error-container text-on-error-container font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">
                      {labels.URGENT}
                    </span>
                  )}
                </div>
                <time dateTime={a.createdAt} className="font-body-sm text-body-sm text-on-surface-variant">
                  {formatDate(a.createdAt)}
                </time>
              </div>
              <div className="pl-3">
                <h2 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors duration-200">{a.title}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant whitespace-pre-wrap">{a.body}</p>
                {a.links?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-4">
                    {a.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-label-md text-label-md text-secondary hover:underline">
                        {l.label || "Open the link"} <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );
}
