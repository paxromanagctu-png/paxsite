// Contact page markup. Pure: renders from `content` (editable text).
// Section ids must match the `anchor` of each group in lib/content/definitions/contact.js.
// Optional details left empty in Content Management are hidden.
import ContactForm from "@/components/ContactForm";

const card = "bg-surface-container-low p-stack-md rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant relative overflow-hidden scroll-mt-24";
const filled = { fontVariationSettings: "'FILL' 1" };

function SocialLink({ href, label, icon }) {
  if (!href) return null;
  return (
    <a
      className="w-12 h-12 rounded-full bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all duration-300"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
    >
      <span className="material-symbols-outlined">{icon}</span>
    </a>
  );
}

export default function ContactView({ content: c, preview = false }) {
  const times = [1, 2, 3]
    .map((n) => ({ label: c[`contact.times.label${n}`], time: c[`contact.times.time${n}`] }))
    .filter((r) => r.label || r.time);
  const email = c["contact.connect.email"];
  const phone = c["contact.connect.phone"];
  const socials = [
    { href: c["contact.connect.instagram"], label: "Instagram", icon: "photo_camera" },
    { href: c["contact.connect.facebook"], label: "Facebook", icon: "group" },
    { href: c["contact.connect.whatsapp"], label: "WhatsApp", icon: "forum" },
  ].filter((s) => s.href);
  const hasConnect = email || phone || socials.length > 0;

  return (
    <div className="flex-grow pt-32 pb-16 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">
      <div id="intro" className="text-center mb-stack-lg scroll-mt-24">
        <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">{c["contact.intro.heading"]}</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto whitespace-pre-line">{c["contact.intro.body"]}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-stack-lg">
        <div id="message-form" className="lg:col-span-7 bg-surface-container-low p-stack-md md:p-stack-lg rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] scroll-mt-24">
          <h2 className="font-headline-md text-headline-md text-primary mb-stack-md">{c["contact.form.heading"]}</h2>
          <ContactForm
            preview={preview}
            labels={{
              name: c["contact.form.name"],
              namePlaceholder: c["contact.form.namePlaceholder"],
              email: c["contact.form.email"],
              emailPlaceholder: c["contact.form.emailPlaceholder"],
              subject: c["contact.form.subject"],
              subjectPlaceholder: c["contact.form.subjectPlaceholder"],
              message: c["contact.form.message"],
              messagePlaceholder: c["contact.form.messagePlaceholder"],
              button: c["contact.form.button"],
              success: c["contact.form.success"],
            }}
          />
        </div>

        <div className="lg:col-span-5 space-y-stack-md">
          <div id="location" className={card}>
            <span className="material-symbols-outlined absolute top-4 right-4 text-secondary/10 text-6xl pointer-events-none" style={filled}>church</span>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary" style={filled}>location_on</span>
              {c["contact.location.heading"]}
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant mb-2 whitespace-pre-line">{c["contact.location.address"]}</p>
          </div>

          {times.length > 0 && (
            <div id="times" className={card}>
              <span className="material-symbols-outlined absolute top-4 right-4 text-secondary/10 text-6xl pointer-events-none" style={filled}>schedule</span>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary" style={filled}>event</span>
                {c["contact.times.heading"]}
              </h3>
              <ul className="space-y-3">
                {times.map((r, i) => (
                  <li key={i} className={`flex justify-between items-center gap-3 ${i < times.length - 1 ? "border-b border-outline-variant/30 pb-2" : ""}`}>
                    <span className="font-body-md text-on-surface font-semibold">{r.label}</span>
                    {r.time && <span className="font-body-sm text-on-surface-variant bg-surface-variant px-3 py-1 rounded-full whitespace-nowrap">{r.time}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Keeps the editor's "Meeting times" focus target when every row is hidden. */}
          {times.length === 0 && preview && <div id="times" />}

          {(hasConnect || preview) && (
            <div id="connect" className={card}>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-4">{c["contact.connect.heading"]}</h3>
              {(email || phone) && (
                <ul className="space-y-2 mb-4">
                  {email && (
                    <li>
                      <a href={`mailto:${email}`} className="flex items-center gap-2 text-on-surface-variant hover:text-primary break-all">
                        <span className="material-symbols-outlined text-secondary">mail</span>
                        {email}
                      </a>
                    </li>
                  )}
                  {phone && (
                    <li>
                      <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-2 text-on-surface-variant hover:text-primary">
                        <span className="material-symbols-outlined text-secondary">call</span>
                        {phone}
                      </a>
                    </li>
                  )}
                </ul>
              )}
              {socials.length > 0 && (
                <div className="flex gap-4">
                  {socials.map((s) => (
                    <SocialLink key={s.label} {...s} />
                  ))}
                </div>
              )}
              {!hasConnect && <p className="font-body-sm text-body-sm text-outline">Hidden on the live site until you add an email, phone or link.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
