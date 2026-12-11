// Support Us page markup. Pure: renders from `content` (editable text).
// Section ids must match the `anchor` of each group in lib/content/definitions/support-us.js.
import DonateForm from "@/components/DonateForm";
import { sizedUrl, sizedSrcSet, parseAmounts } from "@/lib/content/images";

export default function SupportUsView({ content: c }) {
  return (
    <section className="px-container-padding-mobile md:px-container-padding-desktop py-stack-lg pt-24 md:pt-stack-lg max-w-[1200px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-lg items-start">
        <div id="intro" className="space-y-stack-md pt-stack-sm scroll-mt-24">
          <div className="inline-flex items-center space-x-2 bg-secondary-container/20 text-primary px-4 py-1.5 rounded-full font-label-md text-label-md uppercase tracking-wider">
            <span className="material-symbols-outlined text-secondary" style={{ fontSize: "18px" }}>
              favorite
            </span>
            <span>{c["support-us.intro.badge"]}</span>
          </div>
          <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary whitespace-pre-line">
            {c["support-us.intro.heading"]}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg whitespace-pre-line">{c["support-us.intro.body"]}</p>
          <div className="relative h-64 md:h-80 w-full rounded-xl overflow-hidden shadow-sm mt-stack-md bg-primary-container">
            <img fetchPriority="high" className="absolute inset-0 w-full h-full object-cover" alt="Pax Romana GCTU students" src={sizedUrl(c["support-us.intro.image"], 1200)} srcSet={sizedSrcSet(c["support-us.intro.image"], [480, 800, 1200])} sizes="(min-width: 768px) 600px, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent mix-blend-multiply"></div>
          </div>
        </div>

        <div
          id="donate"
          className="bg-surface-container-lowest shadow-[0px_10px_30px_rgba(26,43,76,0.12)] rounded-xl p-stack-md lg:p-[40px] border border-surface-variant scroll-mt-24"
        >
          <h2 className="font-headline-md text-headline-md text-primary mb-stack-sm">{c["support-us.form.heading"]}</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mb-stack-md">{c["support-us.form.intro"]}</p>
          <DonateForm
            amounts={parseAmounts(c["support-us.form.amounts"])}
            labels={{
              customAmount: c["support-us.form.customAmount"],
              customPlaceholder: c["support-us.form.customPlaceholder"],
              name: c["support-us.form.name"],
              email: c["support-us.form.email"],
              anonymous: c["support-us.form.anonymous"],
              button: c["support-us.form.button"],
              success: c["support-us.form.success"],
            }}
          />
        </div>
      </div>
    </section>
  );
}
