import Link from "next/link";
import HeroSlideshow from "@/components/HeroSlideshow"; 

export const metadata = { title: "Home" ,
  description:
    "Pax Romana GCTU is the Catholic students' community at Ghana Communication Technology University, united in faith, academic excellence, and purposeful fellowship."};

export default function Page() {
  return (
    <>
<div className=" md:pt-0 pb-0 pt-0">

<section className="relative w-full min-h-[80dvh] flex items-center justify-center overflow-hidden px-container-padding-mobile md:px-container-padding-desktop py-stack-lg">

<div className="absolute inset-0 z-0">
  <HeroSlideshow />
  <div className="absolute inset-0 bg-primary/23"></div>
  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/15 to-transparent"></div>
</div>
<div className="relative z-10 max-w-[1200px] w-full mx-auto flex flex-col items-center text-center gap-stack-md mt-12 md:mt-24">
<h1 className="font-headline-lg-mobile text-headline-lg-mobile md:font-headline-xl md:text-headline-xl text-on-tertiary drop-shadow-md">
                    Pax Romana GCTU
                </h1>
<p className="font-body-lg text-body-lg text-on-tertiary max-w-2xl drop-shadow-sm font-medium">
                    Welcome to the Catholic students' community at Ghana Communication Technology University. We are united in faith, academic excellence, and purposeful fellowship.
                </p>
<div className="mt-stack-sm flex flex-col sm:flex-row gap-4">
<Link href="/login" className="bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full deep-shadow hover:bg-secondary hover:text-on-secondary transition-all active:scale-95 border border-secondary/20">
                        Join Our Community
                    </Link>
<Link href="/support-us" className="bg-transparent border-2 border-surface-bright text-surface-bright font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full hover:bg-surface-bright/10 transition-colors backdrop-blur-sm">
                        Support Us
                    </Link>
</div>
</div>
</section>

<section className="w-full py-stack-lg my-stack-lg bg-surface-container-lowest">
<div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
<div className="space-y-stack-md">
<div className="inline-flex items-center space-x-2 bg-secondary-container/20 px-4 py-1.5 rounded-full">
<span className="material-symbols-outlined text-secondary text-sm">church</span>
<span className="font-label-md text-label-md text-secondary uppercase tracking-wider">Our Mission</span>
</div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
                        Faith & Excellence at GCTU
                    </h2>
<p className="font-body-md text-body-md text-on-surface-variant">
                        Pax Romana GCTU is more than a student group; it is a spiritual home away from home. We strive to nurture the Catholic faith among students while promoting academic diligence and moral integrity in the modern technological world.
                    </p>
<p className="font-body-md text-body-md text-on-surface-variant">
                        Through our regular liturgical celebrations, intellectual discourse, and community service, we form well-rounded individuals ready to impact society positively.
                    </p>
<div className="pt-stack-sm">
<Link  className="text-primary font-label-md text-label-md uppercase tracking-wider border-b-2 border-primary pb-1 hover:text-secondary hover:border-secondary transition-colors inline-flex items-center" href="/about#leadership">
                            Meet the Executives
                            <span className="material-symbols-outlined ml-2 text-sm">arrow_forward</span>
</Link>
</div>
</div>
<div className="relative h-[400px] rounded-xl overflow-hidden soft-shadow group">
  <img
    className="object-cover object-bottom w-full h-full transition-transform duration-700 ease-out group-hover:scale-110"
    data-alt="A serene, high-quality photograph focusing on a beautiful, modern Catholic altar setup in a university hall."
    src="https://res.cloudinary.com/kt01xwkt/image/upload/f_auto/v1786047274/IMG_3654_gj3lri.heic"
  />
  <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent"></div>
</div>
</div>
</section>

<section className="w-full max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop py-stack-lg my-stack-lg bg-surface-container-low rounded-xl soft-shadow border border-outline-variant/20">
<div className="flex justify-between items-end mb-stack-md">
<div>
<h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-primary">Latest Announcements</h2>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Stay updated with society news</p>
</div>
<Link href="/announcements" className="hidden md:inline-flex items-center gap-1 font-label-md text-label-md uppercase tracking-wider text-secondary hover:text-primary transition-colors">
                    See All <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
</Link>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-stack-md">

<article className="bg-surface rounded-xl soft-shadow overflow-hidden flex flex-col md:col-span-2 group hover:-translate-y-1 transition-transform border border-outline-variant/10 relative">
<div className="h-48 md:h-64 relative overflow-hidden bg-surface-variant">
<img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="A festive banquet hall setting for a university society event." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCFJgr2UVpUBiTs-5XzuHYWiVrMCSc9KxBn0_XBe6Kj43jDVmANyWA4cFj0tLROUSMSZoHtAofIq_szmdOEkxW5DURNgZluFlCZLNjk5ENSmQyD43B_3nPpKfQ8TCo_ipSOmoantx7J1TzcG2_jadZyKlUfiCWY-eYr79VcKBN83i9mkKk-CBhXI38l59kdU3d4xYeAAUeEzEqaZrTD_0mFkdPfFSb601MnECE_2Kr5KmIHRjC-pA8CzQ"/>
<div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
<div className="absolute bottom-4 left-4 right-4">
<span className="inline-block px-3 py-1 bg-secondary-container/90 text-on-secondary-container font-label-md text-label-md uppercase tracking-wide rounded-full text-[10px] mb-2 backdrop-blur-sm">Featured</span>
<h3 className="font-headline-sm text-headline-sm text-on-primary">Annual Harvest 2024</h3>
</div>
</div>
<div className="p-4 md:p-6 flex-grow flex flex-col justify-between">
<div>
<p className="font-body-sm text-body-sm text-on-surface-variant mb-4 line-clamp-3">
                                Join us for our grand Annual Harvest celebration. A time of thanksgiving, fundraising, and grand fellowship to support the society's upcoming initiatives and community outreach programs for the year.
                            </p>
</div>
<div className="flex items-center gap-2 text-primary/70 font-body-sm text-body-sm mt-auto pt-4 border-t border-outline-variant/20">
<span className="material-symbols-outlined text-[16px]">calendar_month</span>
<span>October 25, 2024</span>
</div>
</div>
</article>

<div className="flex flex-col gap-stack-md">
<article className="bg-surface rounded-xl soft-shadow p-4 md:p-6 flex-1 flex flex-col border border-outline-variant/10 hover:border-secondary/30 transition-colors group">
<h3 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors">Joint Service with Legon Pax</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 mb-4">
                            A collaborative mass and social gathering with our brothers and sisters from University of Ghana, Legon. Building bridges across campuses.
                        </p>
<div className="flex items-center gap-2 text-primary/70 font-body-sm text-body-sm mt-auto pt-3 border-t border-outline-variant/10">
<span className="material-symbols-outlined text-[16px]">church</span>
<span>St. Thomas Aquinas</span>
</div>
</article>
<article className="bg-surface rounded-xl soft-shadow p-4 md:p-6 flex-1 flex flex-col border border-outline-variant/10 hover:border-secondary/30 transition-colors group">
<h3 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors">Semester Retreat</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-3 mb-4">
                            Take a step back from academics for a weekend of spiritual renewal, guided meditation, and quiet reflection before final exams begin.
                        </p>
<div className="flex items-center gap-2 text-primary/70 font-body-sm text-body-sm mt-auto pt-3 border-t border-outline-variant/10">
<span className="material-symbols-outlined text-[16px]">nature_people</span>
<span>TBA</span>
</div>
</article>
</div>
</div>
<div className="mt-6 text-center md:hidden">
<Link href="/announcements" className="w-full block text-center py-3 border-2 border-primary text-primary font-label-md text-label-md uppercase tracking-wider rounded-lg active:bg-primary-container transition-colors">
                    See All Announcements
                </Link>
</div>
</section>

<section className="w-full py-stack-lg my-stack-lg bg-surface">
<div className="max-w-[1200px] mx-auto px-container-padding-mobile md:px-container-padding-desktop">
<div className="flex flex-col items-center text-center mb-stack-md">
<h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-primary">Moments of Fellowship</h2>
<div className="w-12 h-1 bg-secondary rounded-full mt-2 mb-4"></div>
<p className="font-body-md text-body-md text-on-surface-variant max-w-xl">Glimpses into our community life, prayer, and academic journey.</p>
</div>
<div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 auto-rows-[150px] md:auto-rows-[200px]">
<div className="col-span-2 row-span-2 rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow">
<img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" data-alt="Students in quiet prayer inside a modern, softly lit chapel." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCOUU5LSOxkDcHh0k9zPZxC9ev64udCbs2c6nKg5aBsDgSTGg03xr0BY8iaiO0RBM8bDsVDhcjOpF1Brg5Fj6A_P98OlNgxeKrtJATEOxjMFSwHqeUhXgbhRfNkyHdR01rudSK5pD2GXsllwtv4jQWL9bUifjd_fp3XA9DCE52czxJBs_UZ_kstBHvGKBxbI-jw0c6bywp_jpQPzVnk877E9EZIQCmDisq81IrhhQ1kuQlA-1IWY7hGEA"/>
<div className="absolute inset-0 bg-primary/20 group-hover:bg-transparent transition-colors duration-500"></div>
</div>
<div className="rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow">
<img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" data-alt="Close up of a choir singing during mass." src="https://res.cloudinary.com/kt01xwkt/image/upload/v1786048707/IMG_0529_Original_lrdb85.jpg"/>
</div>
<div className="rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow">
<img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" data-alt="Students studying collaboratively in a bright campus lounge." src="https://res.cloudinary.com/kt01xwkt/image/upload/v1786048529/IMG_0438_v8ial9.jpg"/>
</div>
<div className="rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow">
<img className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110" data-alt="A wooden cross and rosary resting on an open missal." src="https://lh3.googleusercontent.com/aida-public/AB6AXuB_q6E15LoA5OSajFAtfX0gWjvkqXGmeNDLtcJ1Q-SkiIXAyZ5yX5MC-DC1Y1fbWQiEVI3zV5ld5pUoOcboJaJL6Uab2XQmZsg7KEJEW7Jlb7ECK228u4cgHQlNFnxa_WXTxcJWkRGYRUIKoa6gvJsuhv78lIQscvJjDkHfZjiAeJJwj2k6JkUfp4VJcrPGM4kQFn0waXyAbzFFwBUzX043n_FuWneuhxcEcpqI8k1Hodht2PHAeZRyMg"/>
</div>
<div className="col-span-2 rounded-lg md:rounded-xl overflow-hidden relative group soft-shadow">
<img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" data-alt="A joyful outdoor social gathering of students on a green campus lawn." src="https://lh3.googleusercontent.com/aida-public/AB6AXuC5qoXbqTgPi7_UMIFXjHjIEy8YMVcc2MyRtFkqHBK07_HxBVTB3JyNUGKdSINEnhRtlnnW1QA96nWH205dk2R1ncPOziPBlutJOXfq74BTICV0DdpOhyjoU5SI9OTCgKrcaOnWteQMDTL93Q0QrTfjnikgfx7QGpOdJy5SAdw8e4sKRWJRmfLthCaSh957TSb9MkCvRwrV5rLWPwrvF_IFwoDa_WfGSHwoE2XMGM_bCd_Cngd_ztvnnw"/>
</div>
</div>
<div className="mt-stack-md flex justify-center">
<Link href="/gallery" className="flex items-center gap-2 bg-surface text-primary border border-primary/20 font-label-md text-label-md uppercase tracking-wider px-6 py-3 rounded-full hover:bg-surface-variant transition-colors">
<span className="material-symbols-outlined text-[18px]">photo_library</span>
                        See More Photos
                    </Link>
</div>
</div>
</section>

<section className="w-full relative py-20 px-container-padding-mobile md:px-container-padding-desktop overflow-hidden mt-stack-lg">
<div className="absolute inset-0 bg-primary-container"></div>
<div className="absolute inset-0 opacity-10" style={{backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize: "24px 24px"}}></div>
<div className="relative z-10 max-w-[800px] mx-auto text-center flex flex-col items-center gap-stack-md">
<span className="material-symbols-outlined text-secondary text-[48px]" style={{fontVariationSettings: "'FILL' 1"}}>volunteer_activism</span>
<h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-on-primary">
                     Help us continue our mission on campus.
                 </h2>
<p className="font-body-lg text-body-lg text-on-primary-container max-w-xl">
                     Your support makes a significant difference in fostering faith and intellect among students.
                 </p>
<Link href="/support-us" className="mt-4 inline-block bg-secondary text-on-secondary font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-full deep-shadow hover:bg-secondary-fixed-dim transition-transform active:scale-95">
                     Support Us
                 </Link>
</div>
</section>
</div>
    </>
  );
}
