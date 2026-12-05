// Preview of the sitewide navbar and footer (Content Management → Footer & Navbar).
// Section ids must match the `anchor` of each group in lib/content/definitions/footer-navbar.js.
// The wording itself is read in components/Navbar.jsx and components/Footer.jsx.
import SiteChrome from "@/components/SiteChrome";

export default function FooterNavbarView({ content }) {
  return (
    <SiteChrome content={content} currentPath="/">
      <div id="site-nav" className="scroll-mt-24" />
      <div className="px-container-padding-mobile md:px-container-padding-desktop pt-24 md:pt-stack-lg pb-stack-lg max-w-[1200px] mx-auto">
        <div className="rounded-xl border-2 border-dashed border-outline-variant p-stack-lg text-center text-on-surface-variant min-h-[50vh] flex flex-col items-center justify-center gap-2">
          <span className="material-symbols-outlined text-4xl text-outline">web</span>
          <p className="font-body-lg text-body-lg">Each page's own content appears here.</p>
          <p className="font-body-sm text-body-sm">The menu above (at the bottom on phones) and the footer below are shown on every public page.</p>
        </div>
      </div>
      <div id="site-footer" />
    </SiteChrome>
  );
}
