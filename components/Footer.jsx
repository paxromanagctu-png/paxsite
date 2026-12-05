import Link from "next/link";

// Wording comes from Content Management → Footer & Navbar (`content`).
const linkClass = "font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors";
const iconClass = "material-symbols-outlined hover:text-secondary-fixed-dim cursor-pointer transition-colors";

export default function Footer({ content: c }) {
  const email = c["footer-navbar.footer.email"];
  return (
    <footer className="w-full bg-primary dark:bg-surface-container-highest border-t border-secondary/20 pb-20 md:pb-0">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-stack-lg px-container-padding-mobile md:px-container-padding-desktop py-stack-lg max-w-[1200px] mx-auto">
        <div className="flex flex-col gap-4">
          <div className="font-headline-md text-headline-md text-secondary-container">{c["footer-navbar.footer.name"]}</div>
          <p className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant max-w-xs whitespace-pre-line">
            {c["footer-navbar.footer.tagline"]}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-label-md text-label-md text-on-primary uppercase tracking-wider mb-2">{c["footer-navbar.footer.linksHeading"]}</h3>
          <Link href="/about" className={linkClass}>{c["footer-navbar.footer.about"]}</Link>
          <Link href="/contact" className={linkClass}>{c["footer-navbar.footer.contact"]}</Link>
          <Link href="/privacy-policy" className={linkClass}>{c["footer-navbar.footer.privacy"]}</Link>
          <Link href="/library" className={linkClass}>{c["footer-navbar.footer.library"]}</Link>
        </div>

        <div className="flex flex-col gap-4 md:items-end md:text-right">
          <div className="flex gap-4 text-on-primary/80">
            {email && (
              <a href={`mailto:${email}`} className={iconClass} aria-label={`Email ${email}`} title={email}>
                mail
              </a>
            )}
            <Link href="/contact" className={iconClass} aria-label={c["footer-navbar.footer.contact"]}>
              location_on
            </Link>
          </div>
          <p className="font-body-sm text-body-sm text-on-primary/60 mt-auto pt-4 border-t border-on-primary/10 w-full md:w-auto text-left md:text-right">
            © {new Date().getFullYear()} {c["footer-navbar.footer.name"]}. &lsquo;{c["footer-navbar.footer.motto"]}&rsquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
