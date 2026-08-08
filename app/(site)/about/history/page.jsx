import Link from "next/link";

export const metadata = { title: "Our History" };

export default function Page() {
  return (
    <>
<div className="flex-grow pt-32 pb-24 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">

<header className="text-center mb-stack-lg md:mb-24">
<h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary mb-stack-sm">Our Journey in Faith</h1>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">Tracing the roots of Pax Romana GCTU. A testament to student devotion, academic excellence, and community spirit since our founding.</p>
</header>

<section className="relative mb-32 timeline-line">

<div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between mb-stack-lg md:mb-24 group">

<div className="absolute left-6 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary md:hidden z-20 border-4 border-background"></div>
<div className="w-full md:w-[45%] pl-12 md:pl-0 md:text-right pr-0 md:pr-12 order-2 md:order-1 mt-4 md:mt-0">
<h3 className="font-headline-md text-headline-md text-primary mb-2">The Founding Vision</h3>
<p className="font-body-md text-body-md text-on-surface-variant">A small group of Catholic students gathered with a shared vision for spiritual growth amidst academic pursuits. This foundational meeting established the core tenets of our society.</p>
</div>

<div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high border-4 border-secondary items-center justify-center z-20 shadow-sm">
<div className="w-2 h-2 bg-secondary rounded-full"></div>
</div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-1 md:order-2 flex flex-col md:flex-row md:items-center gap-6">
<div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20 md:-ml-8 md:absolute md:left-[50%] md:translate-x-[2rem]">2005</div>
<img className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant" data-alt="A vintage, slightly sepia-toned photograph of a small group of diverse university students gathered on an early 2000s campus green. They are casually dressed, some holding books, deeply engaged in a respectful discussion. The scene evokes a sense of humble beginnings, quiet reverence, and academic pursuit. Lighting is soft, warm late afternoon sun casting long gentle shadows. Classical architectural elements of a university building are softly blurred in the background. The mood is historic, serene, and foundational, fitting a Modern-Academic aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwqy-_kQa8JV_inS-PkpxCAF7cMivUlbJWkH5lBcS3DRHiFht4Obds-EpLEcOcpupyb1IkvmfNJvQBTMY_G5Tpi2QTG6KyniF2a3k5E0X8W7AMU4jjY4uyPTbgpiCT5qBkG2VhTcNKEupOWKARmcf2haDvyy6xFUk6vbTQVP6VCXrJyoN4Rk6mrNve8ZYaN0kU4opimyDuoOdoCANH994YGfGV2LVYbBq1V5n3u7zUXaqt2ibxZf9z6Q"/>
</div>
</div>

<div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between mb-stack-lg md:mb-24 group">
<div className="absolute left-6 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary md:hidden z-20 border-4 border-background"></div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-1 md:order-1 flex flex-col md:flex-row md:items-center md:justify-end gap-6">
<div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20 md:-mr-8 md:absolute md:right-[50%] md:-translate-x-[2rem] text-right w-full md:w-auto">2012</div>
<img className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant ml-auto" data-alt="A bright, uplifting photograph of Catholic university students engaged in community outreach. They are distributing supplies in a local neighborhood, interacting warmly with residents. The students wear simple, coordinating blue t-shirts. The scene is active, joyful, and deeply compassionate. Lighting is bright, natural daylight conveying transparency and hope. The overall aesthetic is clean, modern, and emotionally resonant, highlighting communal warmth within a serene atmosphere." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDx86uXHl2fcrzMENQ4n9pse3_j9WEhhPRn7HH1GHNbij1feINcYypWB-nrMVaI5i5XKpNb2NLiLflyf5wEbi1cKNQ6baxFVj8OvdaXuUz3iErYz_NzlDuiU_CDpkMPIx0zwb-mH4QbgxtOG7I9pIiPxCwtuBI2SE_6uGDSqepEMbVKQCsYL1ZJ-6oz1EFHnLVAfP-ZNTOWWvDxiROdPJaROHUA_gJE3ypdd9l5Vq0-AprG7vu_01lLfg"/>
</div>
<div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high border-4 border-secondary items-center justify-center z-20 shadow-sm">
<div className="w-2 h-2 bg-secondary rounded-full"></div>
</div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-2 md:order-2 mt-4 md:mt-0">
<h3 className="font-headline-md text-headline-md text-primary mb-2">First Major Outreach</h3>
<p className="font-body-md text-body-md text-on-surface-variant">We expanded our mission beyond the campus borders with our first structured community service initiative. This marked our commitment to living the Gospel through active charity.</p>
</div>
</div>

<div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between mb-stack-lg md:mb-24 group">
<div className="absolute left-6 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary md:hidden z-20 border-4 border-background"></div>
<div className="w-full md:w-[45%] pl-12 md:pl-0 md:text-right pr-0 md:pr-12 order-2 md:order-1 mt-4 md:mt-0">
<h3 className="font-headline-md text-headline-md text-primary mb-2">A Dedicated Sanctuary</h3>
<p className="font-body-md text-body-md text-on-surface-variant">After years of gathering in borrowed spaces, we consecrated our dedicated prayer room on campus. This provided a permanent, quiet refuge for meditation and daily devotion.</p>
</div>
<div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high border-4 border-secondary items-center justify-center z-20 shadow-sm">
<div className="w-2 h-2 bg-secondary rounded-full"></div>
</div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-1 md:order-2 flex flex-col md:flex-row md:items-center gap-6">
<div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20 md:-ml-8 md:absolute md:left-[50%] md:translate-x-[2rem]">2018</div>
<img className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant" data-alt="A serene, beautifully lit photograph of a small, modern Catholic prayer space within a university setting. The room features clean lines, warm oak wood accents, and a simple, elegant crucifix on a pristine white wall. Gentle, diffused sunlight streams through a frosted window, creating a meditative, peaceful atmosphere. The aesthetic is highly elevated, organic, and soft, focusing on negative space and spiritual quietude. Colors are muted creams, deep woods, and soft gold highlights." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwdsJ-muMXXo1QftoeDAgeHRauZ1FyMPfQ-y34-m24183Rtf2K0VcXBwkEvvY8bz23OI5zbkJigBS5wYIwUnilDv7chry3lzrCjBVXdPetRHSW9QHIgdLGi-LasJbbVlSX-C1ZKqbpszjj4BXfy2TScZcfo8yh_ZXqjACJuOqVFceM6y80hU5miXfxUT5Pglk7fO9_d2Su2OvBGq44gbW310baPYmmvFKVQslVzZsdLM91dSfWdEem2w"/>
</div>
</div>

<div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between group">
<div className="absolute left-6 top-6 -translate-x-1/2 w-4 h-4 rounded-full bg-secondary md:hidden z-20 border-4 border-background"></div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-1 md:order-1 flex flex-col md:flex-row md:items-center md:justify-end gap-6">
<div className="font-headline-xl text-headline-xl text-secondary-fixed-dim/40 md:text-secondary-fixed-dim/20 md:-mr-8 md:absolute md:right-[50%] md:-translate-x-[2rem] text-right w-full md:w-auto">2023</div>
<img className="w-full max-w-[300px] h-[200px] object-cover rounded-xl shadow-lg border border-surface-variant ml-auto" data-alt="A joyous, high-quality photograph of a diverse group of university students in formal academic and festive attire, celebrating an anniversary event. They are standing before an elegant, subtly branded backdrop featuring gold and deep blue accents. The students are smiling, conveying a sense of enduring fellowship, academic prestige, and shared faith. The lighting is professional, creating soft, flattering shadows. The overall feel is one of legacy, communal warmth, and modern classical elegance." src="https://lh3.googleusercontent.com/aida-public/AB6AXuCEM9qdcgoBZoHU7Kg_cpUB7454nnDh17pTurHn2ea7Lc-zzzeO47N9BeW9WO0o7CaUydx9e1kJw_a723HMjdjHEAyHWKRVXhWiM5W3Cu5pPr8uZUO21jzdpoEcAT9-Qdg7IIDw4dSN8vyCbGvxqh6hog-qfBpi72ilxcCETtHRmLfQqn5UJVK1fWh44k1cYlHJFGc-42YtXyPYG7Wgrvb3fsRTak00Xs1pmOmeMAnV0LY0LqS60yoIxA"/>
</div>
<div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-surface-container-high border-4 border-secondary items-center justify-center z-20 shadow-sm">
<div className="w-2 h-2 bg-secondary rounded-full"></div>
</div>
<div className="w-full md:w-[45%] pl-12 md:pl-12 order-2 md:order-2 mt-4 md:mt-0">
<h3 className="font-headline-md text-headline-md text-primary mb-2">18th Anniversary</h3>
<p className="font-body-md text-body-md text-on-surface-variant">We celebrated 18 years of fellowship, spiritual maturity, and academic resilience. A grand reunion brought together current students and esteemed alumni to honor our enduring legacy.</p>
</div>
</div>
</section>

<section className="mb-32">
<div className="text-center mb-12">
<h2 className="font-headline-lg md:font-headline-xl text-headline-lg md:text-headline-xl text-primary mb-4">Past Leadership</h2>
<p className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto">Honoring the dedication of those who have guided our society with faith and wisdom.</p>
</div>

<div className="grid grid-cols-1 md:grid-cols-3 gap-6">

<div className="md:col-span-2 bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] overflow-hidden flex flex-col md:flex-row items-center p-6 gap-6 hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
<img className="w-32 h-32 md:w-48 md:h-48 object-cover rounded-full md:rounded-xl shadow-md border-2 border-surface-variant" data-alt="A professional, warm portrait of a young African male university student, dressed in a sharp deep blue suit with a subtle gold lapel pin. He has a gentle, confident smile. The background is a soft, out-of-focus university campus setting bathed in golden hour light. The aesthetic reflects academic prestige, approachability, and modern elegance. The image quality is high, resembling premium editorial photography." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsKGn3IyarZkSNvnIKeb4QKmRifYmWKcsIMs3KnGQA6cWJnggouh_XSqUSyUqLMWk_mMG9OyGBtl_idwNQoB9I0oUW7ACBJxPmw8clYkC1fqrPvboBZylh7U4Zmr712dNY4Nwf6-E_o23th-MDBnDB7KCsOWkXiuVvV6U1BP8QPo3RR9BR5WfYET3bJB3pyqeTnrDtl_2IkRweXX1qlk0bGQ36ekGIZnxGZckB4p9ijX0qsbuykSxw3A"/>
<div>
<div className="inline-block px-3 py-1 bg-secondary/10 text-secondary-fixed-dim rounded-full font-label-md text-label-md mb-3">2022 - 2023</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-1">Emmanuel K. Appiah</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase tracking-wide mb-3">President</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Guided the society through a pivotal period of post-pandemic reconnection, spearheading the grand 18th-anniversary celebrations.</p>
</div>
</div>

<div className="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] p-6 flex flex-col items-center text-center hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
<img className="w-24 h-24 object-cover rounded-full shadow-md mb-4 border-2 border-surface-variant" data-alt="A professional portrait of a young African female university student wearing a modest, elegant blouse in cream tones. She exudes a sense of quiet reverence and organizational leadership. The background is a smooth, light grey studio backdrop, highlighting her serene expression. The lighting is soft and flattering, adhering to a high-end, clean Modern-Academic visual style." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRNjgA1s5rDM5HOZHPzmkiRtKRFVHzwoun4MLHdgfTDDRynbIYRM0kX9PxKECMKnCoOLOaIEROLUqE1k3JUK-ZxJ3AGt20Kx7Wku0OASjimtmiS_9loZZrVoEAejVRWg3Qb0wqVpE_wXd9b1S7mDNi9_gXtLepRAD4X_leQsgT2vdVK11vZuHFVg-NtBh8m4WU3hsGRtnRZ8cwfAnTmWNoKd1KE8hs3R4GPUKElDxF6pgTJaMX5EHZ7w"/>
<h3 className="font-headline-sm text-headline-sm text-primary mb-1">Sarah Osei</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase tracking-wide mb-2">Vice President</p>
<div className="text-secondary font-label-md text-label-md">2021 - 2022</div>
</div>

<div className="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] p-6 flex flex-col items-center text-center hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
<img className="w-24 h-24 object-cover rounded-full shadow-md mb-4 border-2 border-surface-variant" data-alt="A professional portrait of a young African male university student in a crisp white shirt and dark tie, looking thoughtfully towards the camera. He projects an aura of intellectual depth and steadfast faith. The lighting is Rembrandt-style, soft but defining, against a muted, deep blue background. The aesthetic is classical, sturdy, and reliable, fitting a Catholic academic society." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfczP_DFsrYdutlyk9G-a_5_SfrFRJloXGArmkvf7RRtd_uBMMLNT9KT4JDY4aTyVT6oIRbgGA77yH6ehOd39q1bJg7omO9rxASaYivtWH7uiw-NLtchZdYIsIGCfCb6pPZP1nniZrSccip9ZDN1xvFzUfTFjq_ej24i6aLNBhFhktjHQqlAfNXDMR33zfNCEDyhiEHbtXPIyNY4MB9JEwuhfJnFuow87fZbPKe1ZJHmJgbCPid_Qv8w"/>
<h3 className="font-headline-sm text-headline-sm text-primary mb-1">David Mensah</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase tracking-wide mb-2">Organizing Secretary</p>
<div className="text-secondary font-label-md text-label-md">2020 - 2021</div>
</div>

<div className="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] p-6 flex flex-col items-center text-center hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
<img className="w-24 h-24 object-cover rounded-full shadow-md mb-4 border-2 border-surface-variant" data-alt="A professional portrait of a young African female university student wearing a deep blue blazer over a light top. She presents a warm, inviting smile that suggests communal warmth and spiritual devotion. The background is a very soft, abstract blend of cream and light gold, providing a serene atmosphere. The image is high-resolution, adhering to modern editorial photography standards." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDxA6R77oMO_UmbPWteMhgqxG_MaeGj7Ga3SY0LGff6vJ0fo6vgP81OZZuxI2TY0YNpnHIBI7oofsh27458bkJUPOTE_jnhpdS0rNHt3qL1AnKfo5nTD15otFekFruQdjQlG97iYyp3H0BpjYTf8S8qREXTvKrHjP-swOQ2wBvv-PRGjNuMRJRRNAxVaVBVvwwz-Qvip8bcxJMcawWKzEl3zvqEVMowQkR3VbQpgIiBaueRnQqYqjQDkw"/>
<h3 className="font-headline-sm text-headline-sm text-primary mb-1">Grace Addo</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase tracking-wide mb-2">Financial Secretary</p>
<div className="text-secondary font-label-md text-label-md">2019 - 2020</div>
</div>

<div className="bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] p-6 flex flex-col items-center text-center hover:shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-shadow duration-300">
<img className="w-24 h-24 object-cover rounded-full shadow-md mb-4 border-2 border-surface-variant" data-alt="A professional portrait of a young African male university student in traditional academic robes over a suit, signaling historical graduation context. He has a calm, determined expression reflecting academic prestige and resilience. The lighting is soft and even, highlighting a serene atmosphere. The background is a completely clean, crisp off-white, emphasizing the organic softness of the subject." src="https://lh3.googleusercontent.com/aida-public/AB6AXuC75BM9ccxJ1ePV3qRG98x8jj2lqEkJYqX6TBpCnD4BaZ91WazGTHI5dh-yDdRH_Xmwx9JcSWl4CbN8fFBg07HIGVT0BWhnFJZh18_LZrrFypgQPZPBeQlj13sgfd7XxABC4lBnGgCnFR2e-X37gEN7fGTIdJ6Rx7x07FXqki1WxqN-bMEWAjZasOioJdvt4iVFt93J-Az54bF1lucsNnQLZ20ykkkMau4X22fkAX38E5JbcWNaKxe3ww"/>
<h3 className="font-headline-sm text-headline-sm text-primary mb-1">Michael Oti</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase tracking-wide mb-2">President</p>
<div className="text-secondary font-label-md text-label-md">2018 - 2019</div>
</div>
</div>
</section>

<section className="max-w-4xl mx-auto">
<div className="relative bg-primary rounded-[24px] overflow-hidden shadow-[0px_10px_30px_rgba(26,43,76,0.12)]">

<span className="material-symbols-outlined absolute -right-12 -bottom-12 text-[200px] text-primary-container opacity-30 select-none">church</span>
<div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
<div className="text-center md:text-left">
<h2 className="font-headline-md text-headline-md text-on-primary mb-2">Were you part of our leadership?</h2>
<p className="font-body-md text-body-md text-on-primary-container max-w-lg">Your legacy is woven into our history. Share your experiences, reflections, and prayers to inspire the next generation of Catholic leaders.</p>
</div>
<Link href="/contact" className="shrink-0 bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase tracking-wider px-8 py-4 rounded-xl hover:bg-secondary hover:text-on-secondary transition-all active:scale-95 shadow-md flex items-center gap-2">
<span>Share Reflection</span>
<span className="material-symbols-outlined text-[18px]">edit_document</span>
</Link>
</div>
</div>
</section>
</div>
    </>
  );
}
