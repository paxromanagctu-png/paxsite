import Link from "next/link";

// Header for Content Management sub-pages, with the Back link to the hub.
export default function AdminPageHeader({ title, description, action }) {
  return (
    <header className="mb-stack-lg">
      <Link href="/portal/admin/content" className="inline-flex items-center gap-1 text-on-surface-variant hover:text-primary font-label-md text-label-md mb-3">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        Content Management
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">{title}</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">{description}</p>
        </div>
        {action}
      </div>
    </header>
  );
}
