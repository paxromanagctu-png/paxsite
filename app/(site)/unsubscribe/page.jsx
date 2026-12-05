import UnsubscribeForm from "@/components/UnsubscribeForm";
import { getPageContent } from "@/lib/content/getPageContent";
import { validUnsubscribe } from "@/lib/unsubscribe";

export const metadata = { title: "Unsubscribe", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }) {
  const { s, t } = await searchParams;
  const c = await getPageContent("emails");
  const valid = validUnsubscribe(s, t);
  return (
    <section className="min-h-[60vh] flex items-center justify-center px-container-padding-mobile py-stack-lg">
      <div className="max-w-md text-center bg-surface-container-lowest border border-surface-variant rounded-2xl p-stack-lg soft-shadow">
        <span className="mx-auto w-16 h-16 rounded-full bg-secondary/10 text-secondary flex items-center justify-center mb-stack-sm">
          <span className="material-symbols-outlined text-[32px]">unsubscribe</span>
        </span>
        <h1 className="font-headline-md text-headline-md text-primary mb-stack-sm">{c["emails.unsubscribe.heading"]}</h1>
        {valid ? <UnsubscribeForm s={s} t={t} content={c} /> : <p className="font-body-lg text-body-lg text-on-surface-variant">{c["emails.unsubscribe.invalid"]}</p>}
      </div>
    </section>
  );
}
