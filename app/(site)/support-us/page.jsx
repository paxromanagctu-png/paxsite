export const metadata = { title: "Support Us" };

export default function Page() {
  return (
    <>
<div>

<section className="px-container-padding-mobile md:px-container-padding-desktop py-stack-lg max-w-[1200px] mx-auto">
<div className="grid grid-cols-1 lg:grid-cols-2 gap-stack-lg items-start">

<div className="space-y-stack-md pt-stack-sm">
<div className="inline-flex items-center space-x-2 bg-secondary-container/20 text-primary px-4 py-1.5 rounded-full font-label-md text-label-md uppercase tracking-wider">
<span className="material-symbols-outlined text-secondary" style={{fontSize: "18px"}}>favorite</span>
<span>Support Our Mission</span>
</div>
<h1 className="font-headline-lg-mobile md:font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary">
                        Empowering Faith, <br/>Enriching Student Life.
                    </h1>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
                        Your generous contributions are the lifeblood of our society. They directly fund spiritual retreats that deepen our faith, provide essential welfare support to students in need, and power our community outreach programs that serve the wider GCTU campus. 
                    </p>
<div className="relative h-64 md:h-80 w-full rounded-xl overflow-hidden shadow-sm mt-stack-md">
<img className="absolute inset-0 w-full h-full object-cover" data-alt="A serene, beautifully composed photograph of a diverse group of Catholic university students gathered outdoors in a sunlit, grassy campus area. The students are smiling warmly, engaged in a communal activity, reflecting a sense of fellowship and academic prestige. The lighting is soft and natural, evoking a modern-academic aesthetic with quiet reverence and communal warmth. Deep blue and warm gold tones are subtly present in their clothing and the surrounding environment." src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9zIhU2V4_SlbcsDcUT86BGbdflzawLWVVOp7LmKbe0aBhGcCDIKPSxeIUj_uejOdV-v_-C1uVZsAX2WWlEbHarwqB8s7_asN6Ixm8Y_Q4VN4IlSlj0qGT-4QEU1WXGanXSwuLpTTzhCsXOymvjCKf5-ZQfpxcDF33dLffdebgP6krZjoSqD1MXXbhgIR21VLZIAJlkukzsJsrjjhpWCY9sPIaWlq3-Zrru6sg53v8B9MuCo2SEnLj7g"/>
<div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent mix-blend-multiply"></div>
</div>
</div>

<div className="bg-surface-container-lowest shadow-[0px_10px_30px_rgba(26,43,76,0.12)] rounded-xl p-stack-md lg:p-[40px] border border-surface-variant">
<h2 className="font-headline-md text-headline-md text-primary mb-stack-sm">Make a Donation</h2>
<p className="font-body-sm text-body-sm text-on-surface-variant mb-stack-md">Select an amount or enter a custom contribution.</p>
<form className="space-y-stack-md">

<div className="grid grid-cols-3 gap-3">
<button className="border border-outline-variant rounded-lg py-3 font-label-md text-label-md text-primary hover:bg-surface-container-low transition-colors" type="button">
                                GHS 50
                            </button>
<button className="bg-primary border border-primary rounded-lg py-3 font-label-md text-label-md text-secondary-container transition-colors shadow-sm" type="button">
                                GHS 100
                            </button>
<button className="border border-outline-variant rounded-lg py-3 font-label-md text-label-md text-primary hover:bg-surface-container-low transition-colors" type="button">
                                GHS 200
                            </button>
</div>

<div>
<label className="block font-label-md text-label-md text-on-surface mb-2 uppercase">Custom Amount (GHS)</label>
<input className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Enter amount" type="number"/>
</div>

<div className="space-y-4">
<div>
<label className="block font-label-md text-label-md text-on-surface mb-2 uppercase">Full Name</label>
<input className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="John Doe" type="text"/>
</div>
<div>
<label className="block font-label-md text-label-md text-on-surface mb-2 uppercase">Email Address</label>
<input className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="john@example.com" type="email"/>
</div>
</div>

<div className="flex items-center space-x-3 py-2">
<input className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-low" id="anonymous" type="checkbox"/>
<label className="font-body-sm text-body-sm text-on-surface-variant cursor-pointer" htmlFor="anonymous">Give anonymously (Hide my name from Patrons list)</label>
</div>

<button className="w-full bg-primary text-secondary-container font-label-md text-label-md uppercase tracking-wider py-4 rounded-full transition-all hover:bg-primary/90 active:scale-[0.98] shadow-md flex justify-center items-center space-x-2" type="submit">
<span>Give Now</span>
<span className="material-symbols-outlined" style={{fontSize: "20px"}}>volunteer_activism</span>
</button>
</form>
</div>
</div>
</section>

<section className="bg-surface-container-low py-stack-lg border-t border-surface-variant">
<div className="px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto">
<div className="text-center mb-stack-lg">
<h2 className="font-headline-lg text-headline-lg text-primary mb-2">Our Patrons</h2>
<p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mx-auto">
                        We are deeply grateful to the alumni, friends, and families whose unwavering support sustains our community.
                    </p>
</div>
<div className="grid grid-cols-1 md:grid-cols-3 gap-stack-md">

<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-sm border border-secondary/30 relative overflow-hidden flex flex-col">
<div className="absolute top-0 right-0 p-4 opacity-10">
<span className="material-symbols-outlined text-secondary" style={{fontSize: "64px"}}>workspace_premium</span>
</div>
<h3 className="font-headline-md text-headline-md text-secondary mb-stack-sm flex items-center space-x-2">
<span className="w-2 h-2 bg-secondary rounded-full"></span>
<span>Gold Patrons</span>
</h3>
<ul className="space-y-3 font-body-sm text-body-sm text-on-surface">
<li>Dr. Emmanuel Kwame</li>
<li>The Mensah Family</li>
<li>Anonymous Donor</li>
<li>Prof. Grace Osei</li>
<li>St. Thomas Aquinas Parish</li>
</ul>
</div>

<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-sm border border-outline-variant relative overflow-hidden flex flex-col">
<div className="absolute top-0 right-0 p-4 opacity-5">
<span className="material-symbols-outlined text-outline" style={{fontSize: "64px"}}>military_tech</span>
</div>
<h3 className="font-headline-md text-headline-md text-on-primary-fixed-variant mb-stack-sm flex items-center space-x-2">
<span className="w-2 h-2 bg-on-primary-fixed-variant rounded-full"></span>
<span>Silver Patrons</span>
</h3>
<ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
<li>Kwabena Asamoah</li>
<li>Juliet Amoah</li>
<li>Pax Romana Alumni '18</li>
<li>David Nartey</li>
<li>Anonymous (2)</li>
</ul>
</div>

<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-sm border border-outline-variant/50 relative overflow-hidden flex flex-col">
<div className="absolute top-0 right-0 p-4 opacity-5">
<span className="material-symbols-outlined text-tertiary" style={{fontSize: "64px"}}>stars</span>
</div>
<h3 className="font-headline-md text-headline-md text-tertiary mb-stack-sm flex items-center space-x-2">
<span className="w-2 h-2 bg-tertiary rounded-full"></span>
<span>Bronze Patrons</span>
</h3>
<ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
<li>Sarah Boateng</li>
<li>Class of 2022</li>
<li>Michael Addo</li>
<li>Esi Agyeman</li>
<li>Various Contributors</li>
</ul>
</div>
</div>
</div>
</section>
</div>
    </>
  );
}
