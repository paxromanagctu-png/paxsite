import DonateForm from "@/components/DonateForm";

export const metadata = { title: "Support Us",
  description:
    "Support the mission of Pax Romana GCTU through donations and dues — helping us continue fostering faith and fellowship on campus." };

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
<DonateForm />
</div>
</div>
</section>
</div>
    </>
  );
}