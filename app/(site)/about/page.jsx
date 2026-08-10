import Link from "next/link";

export const metadata = { title: "About Us",
  description:
    "Learn about Pax Romana GCTU's mission, history, and executive council — nurturing Catholic faith and academic excellence at GCTU." };

export default function Page() {
  return (
    <>
<div className="flex-grow pt-[104px] pb-stack-lg max-w-[1200px] mx-auto w-full px-container-padding-mobile md:px-container-padding-desktop">

<section className="py-stack-lg text-center flex flex-col items-center">
<span className="material-symbols-outlined text-secondary opacity-50 text-[48px] mb-stack-sm" style={{fontVariationSettings: "'FILL' 1"}}>church</span>
<h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-stack-md max-w-2xl">
                Nurturing Faith, Inspiring Minds
            </h1>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl leading-relaxed">
                We are a vibrant community of Catholic students at Ghana Communication Technology University. Our mission is to foster spiritual growth, academic excellence, and selfless service, rooted deeply in the traditions of the Church while navigating modern university life.
            </p>
</section>

<section className="py-stack-lg">
<h2 className="font-headline-md text-headline-md text-primary mb-stack-md text-center">Our Core Values</h2>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">

<div className="bg-surface-container-lowest rounded-card p-stack-md shadow-low flex flex-col items-center text-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
<div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-secondary">cruelty_free</span>
</div>
<div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-stack-sm">
<span className="material-symbols-outlined text-primary text-[32px]">cruelty_free</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-base">Faith</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">Deepening our relationship with God through prayer, sacraments, and reflection.</p>
</div>

<div className="bg-surface-container-lowest rounded-card p-stack-md shadow-low flex flex-col items-center text-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
<div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-secondary">group</span>
</div>
<div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-stack-sm">
<span className="material-symbols-outlined text-primary text-[32px]">group</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-base">Community</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">Building a welcoming and supportive family away from home for all students.</p>
</div>

<div className="bg-surface-container-lowest rounded-card p-stack-md shadow-low flex flex-col items-center text-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
<div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-secondary">volunteer_activism</span>
</div>
<div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-stack-sm">
<span className="material-symbols-outlined text-primary text-[32px]">volunteer_activism</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-base">Service</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">Extending Christ's love through charitable works and community outreach.</p>
</div>

<div className="bg-surface-container-lowest rounded-card p-stack-md shadow-low flex flex-col items-center text-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
<div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-secondary">eco</span>
</div>
<div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-stack-sm">
<span className="material-symbols-outlined text-primary text-[32px]">eco</span>
</div>
<h3 className="font-headline-sm text-headline-sm text-primary mb-base">Growth</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">Encouraging intellectual, personal, and spiritual maturity during university years.</p>
</div>
</div>
</section>

<section id="leadership" className="py-stack-lg scroll-mt-24">
<h2 className="font-headline-md text-headline-md text-primary mb-stack-md text-center">Meet Our Leadership</h2>
<div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">

<div className="bg-surface-container-lowest rounded-card shadow-low overflow-hidden group">
<div className="h-64 bg-surface-variant relative overflow-hidden">
<img alt="Emmanuel Boateng" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="A professional yet warm portrait of a young African male university student leader wearing a crisp button-down shirt. He has a calm, confident smile. The background is a softly blurred university campus setting with warm, golden hour sunlight. High-quality photography, well-lit, academic aesthetic." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAZ25OD-nFEr4h--lHyrK8jD0k4n2M38LBIZMgFJIHCTMM9bLcluo_QIurKwWtK9UguJ93dNdjmg8F2r_N5j9PygaWieIYg7PtaWjL5pD3wBk9O5nDTaWe_YsOkNnZwNJqMaNd8iG_tYg_gTEu9250smpDfEeDSFa18GoMCL9fLd8URuegTL4aChugyLAH9Pb8dQPPDAQlui7UVrs1OzCCv8fU6dw1ASmW36Tjhb5hCu0a528UK5xvOUQ"/>
<div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
<div className="absolute bottom-0 left-0 p-stack-sm w-full">
<h3 className="font-headline-sm text-headline-sm text-on-primary">Emmanuel Boateng</h3>
<p className="font-label-md text-label-md text-secondary-fixed">President</p>
</div>
</div>
<div className="p-stack-sm bg-surface-container-lowest">
<p className="font-body-sm text-body-sm text-on-surface-variant italic border-l-2 border-secondary pl-4">
                            "Let nothing perturb you, nothing frighten you. All things pass." - St. Teresa of Avila
                        </p>
</div>
</div>

<div className="bg-surface-container-lowest rounded-card shadow-low overflow-hidden group">
<div className="h-64 bg-surface-variant relative overflow-hidden">
<img alt="Sarah Osei" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="A professional and friendly portrait of a young African female university student leader. She is wearing a smart blazer over a modest top and has a welcoming smile. The background features blurred classical architecture or a chapel interior with soft, natural lighting. High-quality editorial style portrait." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBs1DOpWFeKZJtOlPiyiRIEk08SpwPI-ou71L7hqaAGx25p1hiDWuuTzvGANgrwVrnkcGSGzQm3PbWJRciGBLdBwR5a9dQyMQ0nSInQ_YGooCMIa5yQwjuN3wFAkco1sqlygdUvxeQ4QOfAZDZSbAaW1FLxNSmmfZdT0udneziJwlAaaeWWKFpq85rUCtq8ykhC6N6b3BI6GTQ-rdVr5dkZ7Q5cl78Qn0qRHjmZB4rRnw4CMhvDzvt5vw"/>
<div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
<div className="absolute bottom-0 left-0 p-stack-sm w-full">
<h3 className="font-headline-sm text-headline-sm text-on-primary">Sarah Osei</h3>
<p className="font-label-md text-label-md text-secondary-fixed">Vice President</p>
</div>
</div>
<div className="p-stack-sm bg-surface-container-lowest">
<p className="font-body-sm text-body-sm text-on-surface-variant italic border-l-2 border-secondary pl-4">
                            "Preach the Gospel at all times. When necessary, use words." - St. Francis of Assisi
                        </p>
</div>
</div>

<div className="bg-surface-container-lowest rounded-card shadow-low overflow-hidden group">
<div className="h-64 bg-surface-variant relative overflow-hidden">
<img alt="David Mensah" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" data-alt="A warm, approachable portrait of a young African male university student leader. He is wearing a neat polo shirt and holding a notebook. The lighting is soft and bright, giving a sense of academic focus and approachability. The background is a softly blurred modern university library. Professional and crisp." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJxp7kCymrqNOjPzd-axMIm5cLT37kUMlDzYP90TfqK7RfAptSvSATniEdJGAcDqm13X1kKcKC5p1Fh8-7bImq6VA2jLPg4rHpOq7cAa543MbZS7NAxukGFuY-AjfxpRCNXQDzYpCDimgUbVlOFYRxBXipP6gnTI8isr-S25TZ5Agnhj4DgLCgpVogbV_FPjm_oSxoBN_6Xw0Nur9tnUTzoQRQilzZ_zUxkPzGMvz142hfRSYsQRlrjw"/>
<div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
<div className="absolute bottom-0 left-0 p-stack-sm w-full">
<h3 className="font-headline-sm text-headline-sm text-on-primary">David Mensah</h3>
<p className="font-label-md text-label-md text-secondary-fixed">Secretary</p>
</div>
</div>
<div className="p-stack-sm bg-surface-container-lowest">
<p className="font-body-sm text-body-sm text-on-surface-variant italic border-l-2 border-secondary pl-4">
                            "To fall in love with God is the greatest romance; to seek Him the greatest adventure." - St. Augustine
                        </p>
</div>
</div>
</div>
</section>

<section className="py-stack-md mb-stack-lg">
<Link href="/about/history" className="block bg-primary-container rounded-card p-stack-md text-center shadow-low hover:shadow-high transition-shadow duration-300 group">
<p className="font-headline-sm text-headline-sm text-on-primary-container mb-base">
                    Rooted in tradition, growing in faith.
                </p>
<div className="inline-flex items-center text-secondary-fixed font-label-md text-label-md uppercase tracking-wider group-hover:text-secondary-fixed-dim transition-colors">
                    Read our full history 
                    <span className="material-symbols-outlined ml-2 transform group-hover:translate-x-1 transition-transform">arrow_forward</span>
</div>
</Link>
</section>
</div>
    </>
  );
}
