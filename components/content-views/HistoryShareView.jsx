// "Share your story" page markup (/about/history/share). Pure: renders from `content`.
// `preview` (admin preview only) also shows the thank-you message so it can be checked.
// Section ids must match the `anchor` of groups with view: "share" in lib/content/definitions/history.js.
import Link from "next/link";
import ShareStoryForm from "@/components/ShareStoryForm";

export default function HistoryShareView({ content: c, preview = false }) {
  return (
    <div className="flex-grow pt-28 md:pt-32 pb-24 px-container-padding-mobile md:px-container-padding-desktop max-w-2xl mx-auto w-full">
      <Link href="/about/history" className="inline-flex items-center gap-1 text-primary hover:text-secondary font-label-md text-label-md mb-stack-md">
        <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        Our History
      </Link>
      <header id="share-form" className="mb-stack-md scroll-mt-24">
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">
          {c["history.form.heading"]}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant whitespace-pre-line">{c["history.form.intro"]}</p>
      </header>
      <ShareStoryForm successMessage={c["history.form.success"]} />

      {preview && (
        <section id="share-success" className="mt-stack-lg scroll-mt-24">
          <p className="text-[12px] uppercase tracking-wider text-on-surface-variant mb-2 flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            Shown after sending
          </p>
          <div className="bg-surface-container-lowest rounded-xl p-8 text-center soft-shadow border border-dashed border-outline-variant">
            <span className="material-symbols-outlined text-secondary text-[48px] mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
            <p className="font-body-lg text-body-lg text-on-surface whitespace-pre-line">{c["history.form.success"]}</p>
          </div>
        </section>
      )}
    </div>
  );
}
