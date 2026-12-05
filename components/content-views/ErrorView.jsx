// "Something went wrong" screen. Pure: renders from `content` (editable text).
// `onRetry` is given by the real error boundary; in the admin preview the button does nothing.
export default function ErrorView({ content: c, onRetry }) {
  return (
    <section id="error" className="min-h-[70vh] flex items-center justify-center px-container-padding-mobile py-stack-lg bg-background">
      <div className="max-w-lg text-center">
        <span className="mx-auto w-20 h-20 rounded-full bg-error/10 text-error flex items-center justify-center mb-stack-md">
          <span className="material-symbols-outlined text-[40px]">cloud_off</span>
        </span>
        <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">{c["system-pages.error.heading"]}</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-md whitespace-pre-line">{c["system-pages.error.body"]}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onRetry?.()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:bg-primary/90"
          >
            <span className="material-symbols-outlined text-[20px]">refresh</span>
            {c["system-pages.error.retryButton"]}
          </button>
          <a href="/" className="inline-flex items-center gap-2 px-6 py-3 border border-primary text-primary rounded-full font-label-md text-label-md hover:bg-primary/5">
            {c["system-pages.error.homeButton"]}
          </a>
        </div>
      </div>
    </section>
  );
}
