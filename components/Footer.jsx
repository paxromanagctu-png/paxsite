import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";

// Wording comes from Content Management → Footer & Navbar (`content`).
const linkClass = "font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant hover:text-secondary-fixed-dim transition-colors";
const iconClass = "material-symbols-outlined hover:text-secondary-fixed-dim cursor-pointer transition-colors";
const socialClass = "inline-flex hover:text-secondary-fixed-dim transition-colors";

// Brand marks drawn inline (the icon font has no brand logos).
function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a7.9 7.9 0 0 0 4.4 1.3V6.6a4.5 4.5 0 0 1-4.4-4.6Z" />
    </svg>
  );
}
function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" />
      <path
        d="M9.1 8.3c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.4l.6 1.5c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.5-.6c.2-.2.4-.2.6-.1l1.5.7c.2.1.4.3.3.5 0 .4-.2.9-.6 1.2-.5.4-1.2.6-2 .3-2-.6-4.2-2.7-4.8-4.7-.3-.9 0-1.7.3-2.2Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
const isLink = (u) => /^https?:\/\//.test(String(u || "").trim());

export default function Footer({ content: c }) {
  const email = c["footer-navbar.footer.email"];
  const instagram = isLink(c["footer-navbar.footer.instagram"]) && c["footer-navbar.footer.instagram"].trim();
  const tiktok = isLink(c["footer-navbar.footer.tiktok"]) && c["footer-navbar.footer.tiktok"].trim();
  const whatsapp = isLink(c["footer-navbar.footer.whatsapp"]) && c["footer-navbar.footer.whatsapp"].trim();
  return (
    <footer className="w-full bg-primary dark:bg-surface-container-highest border-t border-secondary/20 pb-20 md:pb-0">
      <div id="newsletter-signup" className="border-b border-on-primary/10">
        <div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-md grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-secondary-container">{c["footer-navbar.newsletter.heading"]}</h2>
            <p className="font-body-sm text-body-sm text-on-primary/80 dark:text-on-surface-variant mt-1 max-w-md whitespace-pre-line">
              {c["footer-navbar.newsletter.body"]}
            </p>
          </div>
          <NewsletterForm
            onDark
            className="w-full md:max-w-md md:ml-auto"
            labels={{
              placeholder: c["footer-navbar.newsletter.placeholder"],
              button: c["footer-navbar.newsletter.button"],
              success: c["footer-navbar.newsletter.success"],
            }}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-stack-lg px-container-padding-mobile md:px-container-padding-desktop py-stack-lg max-w-[1200px] mx-auto">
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

        <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1 md:items-end md:text-right">
          <div className="flex items-center gap-4 text-on-primary/80">
            {email && (
              <a href={`mailto:${email}`} className={iconClass} aria-label={`Email ${email}`} title={email}>
                mail
              </a>
            )}
            <Link href="/contact" className={iconClass} aria-label={c["footer-navbar.footer.contact"]}>
              location_on
            </Link>
            {instagram && (
              <a href={instagram} target="_blank" rel="noopener noreferrer" className={socialClass} aria-label="Instagram" title="Instagram">
                <InstagramIcon />
              </a>
            )}
            {tiktok && (
              <a href={tiktok} target="_blank" rel="noopener noreferrer" className={socialClass} aria-label="TikTok" title="TikTok">
                <TikTokIcon />
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={socialClass} aria-label="WhatsApp channel" title="WhatsApp channel">
                <WhatsAppIcon />
              </a>
            )}
          </div>
          <p className="font-body-sm text-body-sm text-on-primary/60 mt-auto pt-4 border-t border-on-primary/10 w-full md:w-auto text-left md:text-right whitespace-nowrap">
            © {new Date().getFullYear()} {c["footer-navbar.footer.name"]}. &lsquo;{c["footer-navbar.footer.motto"]}&rsquo;
          </p>
        </div>
      </div>
    </footer>
  );
}
