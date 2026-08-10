import Link from "next/link";
import NewsletterForm from "@/components/NewsletterForm";

export const metadata = { title: "Spiritual Library",
  description:
    "Prayers, devotional readings, and spiritual resources for Pax Romana GCTU members — including Legion of Mary prayers and curated Catholic texts." };

export default function Page() {
  return (
    <>
      {/* Hero Section — split layout instead of the solid navy banner */}
      <div className="bg-surface-container-low border-b border-outline-variant/30 mb-stack-lg">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg md:py-20 grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
          <div>
            <span className="inline-block px-4 py-1 mb-stack-sm rounded-full bg-secondary/10 text-secondary font-label-md text-label-md border border-secondary/30">
              Sacred Study
            </span>
            <h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">
              Spiritual Library
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">
              Discover peace and wisdom through our curated collection of texts, prayers, and reflections designed to nourish your academic and spiritual journey.
            </p>
          </div>
          <div className="relative h-56 md:h-80 rounded-2xl bg-primary overflow-hidden flex items-center justify-center shadow-[0px_10px_30px_rgba(26,43,76,0.15)]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "url(https://res.cloudinary.com/kt01xwkt/image/upload/v1786230009/IMG_3968_bzhrru.jpg)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            ></div>
            <div className="absolute inset-0 "></div>
            <span className="material-symbols-outlined relative z-10 text-[140px] text-secondary/40" style={{ fontVariationSettings: "'FILL' 1" }}>
              auto_stories
            </span>
          </div>
        </div>
      </div>

      {/* Resource Grid */}
      <section className="py-stack-lg bg-background">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <div className="flex items-center justify-between mb-stack-md">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
              Collections
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {/* Card 1 — Daily Prayers, internal page */}
            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-variant group hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-stack-md text-secondary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-stack-sm">Daily Prayers</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant flex-grow mb-stack-md">
                Morning and evening devotions, novenas, and rosary guides to anchor your daily routine in faith.
              </p>
              <Link href="/library/daily-prayers" className="inline-flex items-center text-primary font-label-md text-label-md group-hover:text-secondary transition-colors mt-auto">
                View Resource <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
              </Link>
            </div>

            {/* Card 3 — Bible Study Guides, external */}
            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-variant group hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-stack-md text-secondary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-stack-sm">Bible Study Guides</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant flex-grow mb-stack-md">
                Official USCCB study materials, commentaries, and guides for personal or group Scripture study.
              </p>
              <a 
                href="https://www.usccb.org/offices/new-american-bible/study-materials"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-primary font-label-md text-label-md group-hover:text-secondary transition-colors mt-auto"
              >
                View Resource <span className="material-symbols-outlined ml-1 text-sm">open_in_new</span>
              </a>
            </div>

            {/* Card 4 — Liturgical Music, external */}
            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-variant group hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-stack-md text-secondary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>music_note</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-stack-sm">Liturgical Music</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant flex-grow mb-stack-md">
                A free collection of Catholic hymn sheet music for choir, organ, and congregational singing.
              </p>
              <a
                href="https://musescore.com/artist/catholic_hymn-378098"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-primary font-label-md text-label-md group-hover:text-secondary transition-colors mt-auto"
              >
                View Resource <span className="material-symbols-outlined ml-1 text-sm">open_in_new</span>
              </a>
            </div>

            {/* Card 5 — Legion of Mary, anchors to the section below on this same page */}
            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-variant group hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-stack-md text-secondary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>groups</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-primary mb-stack-sm">Legion of Mary</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant flex-grow mb-stack-md">
                A lay apostolic organisation at the service of the Church, dedicated to spiritual development and evangelization.
              </p>
              <Link href="#legion-of-mary" className="inline-flex items-center text-primary font-label-md text-label-md group-hover:text-secondary transition-colors mt-auto">
                View Resource <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Legion of Mary Prayers */}
      <section id="legion-of-mary" className="py-stack-lg bg-surface-container-low scroll-mt-24">
        <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
          <div className="text-center mb-stack-lg max-w-3xl mx-auto">
            <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">
              Legion of Mary Prayers
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              The Legion of Mary is a lay apostolic organisation at the service of the Church, under ecclesiastical guidance. Its official prayers, the Tessera, are recited at every meeting to nourish the spiritual life of its members.
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm p-stack-lg md:p-12 flex flex-col md:flex-row items-center justify-between gap-stack-md">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center text-secondary shrink-0">
                <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  groups
                </span>
              </div>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary mb-1">Prayers, History &amp; Resources</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Compiled and maintained by a member of our own community.
                </p>
              </div>
            </div>
            <a
              href="https://legionary.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-primary hover:bg-primary/90 text-on-primary px-6 py-3 rounded-lg font-label-md text-label-md transition-colors shadow-sm flex items-center gap-2 whitespace-nowrap"
            >
              Visit Legion of Mary Site
              <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            </a>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-stack-md">
            {[
              { label: "The Tessera", href: "https://legionary.pages.dev/index.html#tessera" },
              { label: "History of Frank Duff", href: "https://legionary.pages.dev/index.html#frank-duff" },
              { label: "Prayer for Beatification", href: "https://legionary.pages.dev/index.html#beatification-prayer" },
              { label: "Rosary Prayers", href: "https://legionary.pages.dev/rosary.html" },
            ].map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-surface-container-lowest border border-surface-variant rounded-lg px-4 py-3 text-center font-label-md text-label-md text-primary hover:text-secondary hover:border-secondary/40 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          </div>
        </div>
      </section>

      {/* Featured Publication */}
      <section className="py-stack-lg bg-surface-container-low">
            <div className="max-w-7xl mx-auto px-container-padding-mobile md:px-container-padding-desktop">
                <div className="bg-surface-container-lowest rounded-xl shadow-[0px_10px_30px_rgba(26,43,76,0.12)] overflow-hidden flex flex-col md:flex-row items-stretch">
                <div className="w-full md:w-2/5 min-h-[300px] relative">
                    <img
                    className="absolute inset-0 w-full h-full object-cover"
                    data-alt="A beautifully bound, classical-style book cover featuring intricate gold foil stamping on deep navy blue leather, titled 'Confessions' by St. Augustine, resting elegantly on a textured linen surface with soft, diffused lighting."
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtjMfFH_PZjhPaX1qEXEMvlq4vHjPzwLkGB1r0EmQ_G97sRx1IAVJGre2R3N4gA26-sDm_pa6Rr1gc0mnWXmdRUBIA-kcELnvQe9D27RurA57APtN0QqGTsQHmrl5JSNfQwQvAcnpU0GEGv8co14JsQq-Vv6afUvYnfD8jqu4vM_zLOAPKnWhpTIdi9M_jLGU4jMhjj7WDM96j5pjciTO9wWYsTNT0GcsIDb49ZZ31xUNTuvGC91hszA"
                    />
                </div>
               <div className="w-full md:w-3/5 p-stack-lg md:p-12 flex flex-col justify-center">
                    <span className="inline-block px-3 py-1 mb-stack-sm rounded-full bg-secondary/10 text-secondary font-label-md text-label-md w-fit">
                    Featured Reading
                    </span>
                    <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-sm">
                    The Confessions of St. Augustine
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-stack-md max-w-xl">
                    A profound spiritual autobiography that chronicles Augustine's journey from wayward youth to devout Christian. This timeless classic remains one of the most influential works in Western theology and philosophy, offering deep insights into human nature, grace, and the search for truth.
                    </p>
                    <div className="flex flex-wrap gap-4">
                    <Link
                        href="/library/confess"
                        className="bg-primary hover:bg-primary/90 text-on-primary px-6 py-3 rounded-lg font-label-md text-label-md transition-colors shadow-sm flex items-center"
                    >
                        <span className="material-symbols-outlined mr-2 text-sm">menu_book</span> Read Online
                    </Link>
                    <a
                        href="/assets/confess.pdf"
                        download
                        className="border border-primary text-primary hover:bg-primary/5 px-6 py-3 rounded-lg font-label-md text-label-md transition-colors flex items-center"
                    >
                        <span className="material-symbols-outlined mr-2 text-sm">download</span> Download PDF
                    </a>
                    </div>
                </div>
                </div>
            </div>
        </section>

      {/* Newsletter Signup */}
      <section className="py-stack-lg bg-background">
        <div className="max-w-4xl mx-auto px-container-padding-mobile md:px-container-padding-desktop text-center">
          <div className="bg-primary-container rounded-xl p-stack-lg md:p-16 shadow-[0px_10px_30px_rgba(26,43,76,0.12)] relative overflow-hidden">
            <span className="material-symbols-outlined absolute -bottom-10 -right-10 text-[200px] text-white opacity-5">mail</span>
            <h2 className="font-headline-md text-headline-md text-on-primary-container mb-stack-sm relative z-10">
              Weekly Spiritual Reflections
            </h2>
            <p className="font-body-md text-body-md text-on-primary-container/80 mb-stack-md max-w-lg mx-auto relative z-10">
              Sign up to receive curated readings, saint quotes, and thoughtful reflections directly to your inbox every Sunday morning.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}