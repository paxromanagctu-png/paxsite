import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-primary dark:bg-surface-container-highest border-t border-secondary/20 pb-20 md:pb-0">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-stack-lg px-container-padding-mobile md:px-container-padding-desktop py-stack-lg max-w-[1200px] mx-auto">
        <div className="flex flex-col gap-4">
          <div className="font-headline-md text-headline-md text-secondary-container">
            Pax Romana GCTU
          </div>
          <p className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant max-w-xs">
            Nurturing faith and building intellect within the university community.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-label-md text-label-md text-on-primary uppercase tracking-wider mb-2">
            Quick Links
          </h3>
          <Link
            href="/about"
            className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors"
          >
            Ministries
          </Link>
          <Link
            href="/contact"
            className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors"
          >
            Contact Us
          </Link>
          <Link
            href="/privacy-policy"
            className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/about/history"
            className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors"
          >
            Spiritual Quotes
          </Link>
        </div>

        <div className="flex flex-col gap-4 md:items-end md:text-right">
          <div className="flex gap-4 text-on-primary/80">
            <a
              href="mailto:info@paxromanagctu.org"
              className="material-symbols-outlined hover:text-secondary-fixed-dim cursor-pointer transition-colors"
            >
              mail
            </a>
            <Link
              href="/contact"
              className="material-symbols-outlined hover:text-secondary-fixed-dim cursor-pointer transition-colors"
            >
              location_on
            </Link>
          </div>
          <p className="font-body-sm text-body-sm text-on-primary/60 mt-auto pt-4 border-t border-on-primary/10 w-full md:w-auto text-left md:text-right">
            © {new Date().getFullYear()} Pax Romana GCTU. &lsquo;Liberation For Peace&rsquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
