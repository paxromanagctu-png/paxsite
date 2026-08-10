export const metadata = { title: "Contact Us" ,
  description:
    "Get in touch with Pax Romana GCTU — reach out with questions, prayer requests, or to learn more about joining our community."};

export default function Page() {
  return (
    <>
<div className="flex-grow pt-32 pb-16 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">

<div className="text-center mb-stack-lg">
<h1 className="font-headline-xl text-headline-xl text-primary mb-stack-sm md:hidden hidden">Contact Us</h1>
<h1 className="font-headline-xl text-headline-xl text-primary mb-stack-sm hidden md:block">Contact Us</h1>
<p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
                We'd love to hear from you. Whether you have a question about our meetings, events, or just want to connect, send us a message.
            </p>
</div>
<div className="grid grid-cols-1 lg:grid-cols-12 gap-stack-lg">

<div className="lg:col-span-7 bg-surface-container-low p-stack-md md:p-stack-lg rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)]">
<h2 className="font-headline-md text-headline-md text-primary mb-stack-md">Send a Message</h2>
<form className="space-y-stack-md">
<div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
<div>
<label className="block font-label-md text-label-md uppercase text-on-surface-variant mb-2" htmlFor="name">Full Name</label>
<input className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-on-surface placeholder:text-outline transition-colors" id="name" name="name" placeholder="John Doe" type="text"/>
</div>
<div>
<label className="block font-label-md text-label-md uppercase text-on-surface-variant mb-2" htmlFor="email">Email Address</label>
<input className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-on-surface placeholder:text-outline transition-colors" id="email" name="email" placeholder="john@example.com" type="email"/>
</div>
</div>
<div>
<label className="block font-label-md text-label-md uppercase text-on-surface-variant mb-2" htmlFor="subject">Subject</label>
<input className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-on-surface placeholder:text-outline transition-colors" id="subject" name="subject" placeholder="How can we help?" type="text"/>
</div>
<div>
<label className="block font-label-md text-label-md uppercase text-on-surface-variant mb-2" htmlFor="message">Message</label>
<textarea className="w-full bg-transparent border-0 border-b-2 border-outline-variant focus:border-primary focus:ring-0 px-0 py-2 font-body-md text-on-surface placeholder:text-outline transition-colors resize-none" id="message" name="message" placeholder="Your message here..." rows="4"></textarea>
</div>
<button className="w-full md:w-auto font-label-md text-label-md uppercase tracking-wider bg-primary text-on-primary px-8 py-3 rounded-full hover:bg-primary-container transition-colors shadow-md mt-4" type="submit">
                        Send Message
                    </button>
</form>
</div>

<div className="lg:col-span-5 space-y-stack-md">
<div className="bg-surface-container-low p-stack-md rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant relative overflow-hidden">
<span className="material-symbols-outlined absolute top-4 right-4 text-secondary/10 text-6xl pointer-events-none" style={{fontVariationSettings: "'FILL' 1"}}>church</span>
<h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
<span className="material-symbols-outlined text-secondary" style={{fontVariationSettings: "'FILL' 1"}}>location_on</span>
                        Meeting Location
                    </h3>
<p className="font-body-md text-body-md text-on-surface-variant mb-2">
                        GCTU Campus Chapel<br/>
                        Main Campus, Tesano<br/>
                        Accra, Ghana
                    </p>
</div>
<div className="bg-surface-container-low p-stack-md rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant relative overflow-hidden">
<span className="material-symbols-outlined absolute top-4 right-4 text-secondary/10 text-6xl pointer-events-none" style={{fontVariationSettings: "'FILL' 1"}}>schedule</span>
<h3 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
<span className="material-symbols-outlined text-secondary" style={{fontVariationSettings: "'FILL' 1"}}>event</span>
                        Meeting Times
                    </h3>
<ul className="space-y-3">
<li className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
<span className="font-body-md text-on-surface font-semibold">Sunday Mass</span>
<span className="font-body-sm text-on-surface-variant bg-surface-variant px-3 py-1 rounded-full">7:00 AM</span>
</li>
<li className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
<span className="font-body-md text-on-surface font-semibold">Wednesday Meeting</span>
<span className="font-body-sm text-on-surface-variant bg-surface-variant px-3 py-1 rounded-full">5:30 PM</span>
</li>
<li className="flex justify-between items-center">
<span className="font-body-md text-on-surface font-semibold">Friday Prayers</span>
<span className="font-body-sm text-on-surface-variant bg-surface-variant px-3 py-1 rounded-full">6:00 PM</span>
</li>
</ul>
</div>
<div className="bg-surface-container-low p-stack-md rounded-xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant">
<h3 className="font-headline-sm text-headline-sm text-primary mb-4">Connect With Us</h3>
<div className="flex gap-4">
<a className="w-12 h-12 rounded-full bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all duration-300" href="#">
<span className="material-symbols-outlined" data-icon="photo_camera">photo_camera</span>
</a>
<a className="w-12 h-12 rounded-full bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all duration-300" href="#">
<span className="material-symbols-outlined" data-icon="group">group</span>
</a>
<a className="w-12 h-12 rounded-full bg-primary/5 text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-all duration-300" href="#">
<span className="material-symbols-outlined" data-icon="forum">forum</span>
</a>
</div>
</div>
</div>
</div>
</div>
    </>
  );
}
