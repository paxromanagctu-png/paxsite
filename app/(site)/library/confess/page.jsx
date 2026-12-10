import Link from "next/link";

import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "/library/confess",
  "The Confessions of St. Augustine",
  "Read The Confessions of St. Augustine online, free, in the Pax Romana GCTU spiritual library.",
);

export default function Page() {
  return (
    <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-md flex flex-col h-[calc(100vh-80px)]">
      <div className="flex items-center justify-between mb-stack-sm">
        <div>
          <Link
            href="/library"
            className="inline-flex items-center gap-1 text-primary font-label-md text-label-md hover:text-secondary transition-colors mb-2"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Back to Library
          </Link>
          <h1 className="font-headline-md text-headline-md text-primary">
            The Confessions of St. Augustine
          </h1>
        </div>

        <a
          href="/assets/confess.pdf"
          download
          className="hidden sm:inline-flex items-center gap-2 border border-primary text-primary hover:bg-primary/5 px-5 py-2.5 rounded-lg font-label-md text-label-md transition-colors"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Download
        </a>
      </div>

      <div className="flex-1 rounded-xl overflow-hidden border border-outline-variant shadow-[0px_4px_20px_rgba(26,43,76,0.06)]">
        <iframe
          src="/assets/confess.pdf"
          title="The Confessions of St. Augustine"
          className="w-full h-full"
        />
      </div>
    </div>
  );
}