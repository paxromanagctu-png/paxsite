export const metadata = { title: "Announcements", description:
    "Stay updated with the latest news, events, and announcements from Pax Romana GCTU." };

export default function Page() {
  return (
    <>
<div className="flex-grow pt-[100px] pb-stack-lg md:pt-[120px] px-container-padding-mobile md:px-container-padding-desktop max-w-5xl mx-auto w-full">

<header className="mb-stack-lg text-center md:text-left flex flex-col md:flex-row justify-between items-center md:items-end border-b border-outline-variant/30 pb-stack-md">
<div>
<h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">Society Announcements</h1>
<p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">Stay updated with the latest news, events, and spiritual gatherings within our community.</p>
</div>

<div className="hidden md:flex h-12 w-12 rounded-full bg-surface-container-highest items-center justify-center text-primary mt-4 md:mt-0">
<span className="material-symbols-outlined" data-icon="notifications">notifications</span>
</div>
</header>

<div className="flex overflow-x-auto hide-scrollbar space-x-3 mb-stack-md pb-2 -mx-container-padding-mobile px-container-padding-mobile md:mx-0 md:px-0">
<button className="whitespace-nowrap px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md uppercase transition-transform active:scale-95 shadow-sm">All</button>
<button className="whitespace-nowrap px-5 py-2 rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md uppercase hover:bg-surface-variant transition-colors duration-200 active:scale-95">Events</button>
<button className="whitespace-nowrap px-5 py-2 rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md uppercase hover:bg-surface-variant transition-colors duration-200 active:scale-95">Retreats</button>
<button className="whitespace-nowrap px-5 py-2 rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md uppercase hover:bg-surface-variant transition-colors duration-200 active:scale-95">Meetings</button>
<button className="whitespace-nowrap px-5 py-2 rounded-full bg-surface-container-high text-on-surface font-label-md text-label-md uppercase hover:bg-surface-variant transition-colors duration-200 active:scale-95">General</button>
</div>

<div className="flex flex-col space-y-stack-sm">

<article className="bg-surface-container-lowest rounded-xl p-6 shadow-soft hover:shadow-md transition-shadow duration-300 border border-outline-variant/20 relative overflow-hidden group cursor-pointer">

<div className="absolute left-0 top-0 bottom-0 w-1 bg-secondary group-hover:w-2 transition-all duration-300"></div>
<div className="flex justify-between items-start mb-4 pl-3">
<span className="inline-block bg-secondary-container/40 text-on-secondary-container font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">Retreat</span>
<time className="font-body-sm text-body-sm text-on-surface-variant">October 24, 2024</time>
</div>
<div className="pl-3">
<h2 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors duration-200">Annual Lenten Retreat Preparation Guidelines</h2>
<p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">As we approach the holy season, please review the guidelines for fasting, prayer schedules, and items to bring for our upcoming spiritual retreat at the Achimota center.</p>
</div>
</article>

<article className="bg-surface-container-lowest rounded-xl p-6 shadow-soft hover:shadow-md transition-shadow duration-300 border border-outline-variant/20 relative overflow-hidden group cursor-pointer">
<div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/40 group-hover:bg-primary group-hover:w-2 transition-all duration-300"></div>
<div className="flex justify-between items-start mb-4 pl-3">
<span className="inline-block bg-surface-variant text-on-surface-variant font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">Meeting</span>
<time className="font-body-sm text-body-sm text-on-surface-variant">October 18, 2024</time>
</div>
<div className="pl-3">
<h2 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors duration-200">General Assembly & Executive Elections</h2>
<p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">All members are required to attend the mandatory general assembly this Friday. Voting for the new executive board will take place immediately after the opening prayer.</p>
</div>
</article>

<article className="bg-surface-container-lowest rounded-xl p-6 shadow-soft hover:shadow-md transition-shadow duration-300 border border-outline-variant/20 relative overflow-hidden group cursor-pointer">
<div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary/40 group-hover:bg-tertiary group-hover:w-2 transition-all duration-300"></div>
<div className="flex justify-between items-start mb-4 pl-3">
<span className="inline-block bg-tertiary-container/40 text-on-tertiary-container font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">Event</span>
<time className="font-body-sm text-body-sm text-on-surface-variant">October 10, 2024</time>
</div>
<div className="pl-3">
<h2 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors duration-200">Freshers Welcome Mass & Orientation</h2>
<p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">Join us in welcoming the new intake of Catholic students to GCTU. The welcome mass will be held at the main auditorium, followed by a brief orientation and socialization session.</p>
</div>
</article>

<article className="bg-surface-container-lowest rounded-xl p-6 shadow-soft hover:shadow-md transition-shadow duration-300 border border-outline-variant/20 relative overflow-hidden group cursor-pointer">
<div className="absolute left-0 top-0 bottom-0 w-1 bg-outline-variant group-hover:bg-outline group-hover:w-2 transition-all duration-300"></div>
<div className="flex justify-between items-start mb-4 pl-3">
<span className="inline-block bg-surface-container-highest text-on-surface font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">General</span>
<time className="font-body-sm text-body-sm text-on-surface-variant">October 02, 2024</time>
</div>
<div className="pl-3">
<h2 className="font-headline-sm text-headline-sm text-primary mb-2 group-hover:text-secondary transition-colors duration-200">Call for Pax Choir Members</h2>
<p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">The Pax Choir is looking for new voices! If you have a passion for singing and wish to serve the society through music, auditions will be held this Saturday at the society office.</p>
</div>
</article>

<div className="py-stack-md flex justify-center">
<button className="font-label-md text-label-md uppercase tracking-wider text-primary hover:text-secondary transition-colors flex items-center gap-2">
<span className="material-symbols-outlined animate-spin-slow" data-icon="refresh" style={{fontSize: "20px"}}>refresh</span>
                    Load Older Announcements
                </button>
</div>
</div>
</div>



    </>
  );
}
