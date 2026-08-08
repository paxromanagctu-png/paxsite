import Link from "next/link";

export const metadata = { title: "Admin Dashboard" };

export default function Page() {
  return (
    <>
<div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">

<header className="mb-stack-lg flex justify-between items-end">
<div>
<h2 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">Executive Overview</h2>
<p className="font-body-md text-body-md text-on-surface-variant mt-2">Welcome back. Here is the current state of the society.</p>
</div>
<button className="hidden md:flex items-center space-x-2 bg-primary text-on-primary px-6 py-3 rounded-xl hover:bg-primary-container transition-colors shadow-sm">
<span className="material-symbols-outlined">download</span>
<span className="font-label-md text-label-md uppercase tracking-wider">Export Report</span>
</button>
</header>

<section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter mb-stack-lg">
<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-soft border border-outline-variant/30 flex flex-col justify-between h-32 relative overflow-hidden group">
<div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-primary">groups</span>
</div>
<div className="flex items-center space-x-2 text-on-surface-variant mb-2 relative z-10">
<span className="material-symbols-outlined text-[20px]">groups</span>
<span className="font-label-md text-label-md uppercase">Total Students</span>
</div>
<div className="font-headline-xl text-headline-xl text-primary relative z-10">
                    842
                </div>
</div>
<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-soft border border-outline-variant/30 flex flex-col justify-between h-32 relative overflow-hidden group">
<div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-primary">account_balance_wallet</span>
</div>
<div className="flex items-center space-x-2 text-on-surface-variant mb-2 relative z-10">
<span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
<span className="font-label-md text-label-md uppercase">Dues Paid (Term)</span>
</div>
<div className="font-headline-xl text-headline-xl text-primary relative z-10">
                    ₵12,450
                </div>
</div>
<div className="bg-surface-container-lowest rounded-xl p-stack-md shadow-soft border border-outline-variant/30 flex flex-col justify-between h-32 relative overflow-hidden group">
<div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-error">warning</span>
</div>
<div className="flex items-center space-x-2 text-on-surface-variant mb-2 relative z-10">
<span className="material-symbols-outlined text-[20px]">warning</span>
<span className="font-label-md text-label-md uppercase">Outstanding</span>
</div>
<div className="font-headline-xl text-headline-xl text-error relative z-10">
                    ₵3,200
                </div>
</div>
<div className="bg-secondary-container rounded-xl p-stack-md shadow-soft flex flex-col justify-between h-32 relative overflow-hidden group cursor-pointer hover:bg-secondary-fixed transition-colors">
<div className="absolute -right-4 -top-4 opacity-10 transition-opacity">
<span className="material-symbols-outlined text-[100px] text-on-secondary-container">fact_check</span>
</div>
<div className="flex items-center space-x-2 text-on-secondary-container mb-2 relative z-10">
<span className="material-symbols-outlined text-[20px]">fact_check</span>
<span className="font-label-md text-label-md uppercase">Pending Approvals</span>
</div>
<div className="flex items-end justify-between relative z-10">
<div className="font-headline-xl text-headline-xl text-on-secondary-container">
                        14
                    </div>
<span className="material-symbols-outlined text-on-secondary-container mb-1">arrow_forward</span>
</div>
</div>
</section>

<section className="bg-surface-container-lowest rounded-xl shadow-soft border border-outline-variant/30 overflow-hidden">
<div className="p-stack-md border-b border-outline-variant/30 flex justify-between items-center bg-surface/50">
<h3 className="font-headline-md text-headline-md text-primary">Recent Administrative Activity</h3>
<Link href="/portal/admin/audit-log" className="text-secondary font-label-md text-label-md uppercase hover:underline">View All</Link>
</div>
<div className="divide-y divide-outline-variant/20">

<div className="p-stack-md hover:bg-surface-container-low transition-colors flex gap-4 items-start">
<div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-on-primary text-sm">payments</span>
</div>
<div className="flex-1">
<p className="font-body-md text-body-md text-on-surface"><span className="font-semibold text-primary">Financial Sec.</span> approved a dues payment of ₵50.00 for <span className="font-semibold text-primary">John Doe</span>.</p>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Today at 10:42 AM</p>
</div>
</div>

<div className="p-stack-md hover:bg-surface-container-low transition-colors flex gap-4 items-start">
<div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-on-secondary-container text-sm">how_to_reg</span>
</div>
<div className="flex-1">
<p className="font-body-md text-body-md text-on-surface"><span className="font-semibold text-primary">President</span> approved 3 new member registrations.</p>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Yesterday at 4:15 PM</p>
</div>
</div>

<div className="p-stack-md hover:bg-surface-container-low transition-colors flex gap-4 items-start">
<div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-on-surface-variant text-sm">edit_document</span>
</div>
<div className="flex-1">
<p className="font-body-md text-body-md text-on-surface"><span className="font-semibold text-primary">Organizing Sec.</span> updated the content for the upcoming "Welcome Mass" event.</p>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Oct 24, 2023</p>
</div>
</div>
</div>
</section>
</div>
    </>
  );
}
