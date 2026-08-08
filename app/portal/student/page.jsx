import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Student Dashboard",
};


export default async function Page() {

  const session = await getServerSession(authOptions);


  if (!session) {
    return (
      <div className="p-10">
        Please login first.
      </div>
    );
  }


  const student = await prisma.user.findUnique({
    where:{
      id:session.user.id
    },
    include:{
      duesRecords:{
        orderBy:{
          createdAt:"desc"
        },
        take:1
      },
      payments:{
        orderBy:{
          createdAt:"desc"
        },
        take:5
      }
    }
  });



  if(!student){
    return (
      <div className="p-10">
        Student record not found.
      </div>
    );
  }



  const dues = student.duesRecords[0];


  const amountOwed = Number(dues?.amountOwed ?? 0);

  const amountPaid = Number(dues?.amountPaid ?? 0);

  const balance = amountOwed - amountPaid;


  const percentage =
    amountOwed > 0
    ? Math.round((amountPaid / amountOwed) * 100)
    : 0;



return (

<div className="flex-1 md:ml-64 p-container-padding-mobile md:p-container-padding-desktop max-w-[1200px] mx-auto w-full">


<header className="mb-stack-lg">

<h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">

Welcome back, {student.name}

</h2>


<p className="font-body-md text-on-surface-variant italic">

Cast all your anxiety on him because he cares for you. — 1 Peter 5:7

</p>

</header>




<div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">



<section className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-stack-md soft-shadow border border-surface-variant">


<div className="flex justify-between items-center mb-stack-md">


<h3 className="font-headline-sm text-primary flex items-center">

<span className="material-symbols-outlined mr-2 text-secondary">
account_balance_wallet
</span>

Academic Year Dues Overview

</h3>


<Link
href="/portal/student/payments"
className="bg-primary text-on-primary px-6 py-3 rounded-full"
>

Pay Now

</Link>


</div>




<p className="text-on-surface-variant mb-4">

{dues?.term ?? "No active dues"}

</p>



<div className="grid grid-cols-1 md:grid-cols-3 gap-4">


<div className="bg-surface p-5 rounded-xl border">

<span className="text-sm">
Amount Owed
</span>

<h2 className="text-primary text-2xl font-bold">

GH₵ {amountOwed.toFixed(2)}

</h2>

</div>




<div className="bg-surface p-5 rounded-xl border">

<span className="text-sm">
Amount Paid
</span>

<h2 className="text-green-600 text-2xl font-bold">

GH₵ {amountPaid.toFixed(2)}

</h2>

</div>





<div className="bg-primary-container p-5 rounded-xl">


<span className="text-sm">

Outstanding Balance

</span>


<h2 className="text-secondary text-2xl font-bold">

GH₵ {balance.toFixed(2)}

</h2>


</div>


</div>





<div className="mt-6 bg-surface-variant rounded-full h-3 overflow-hidden">


<div
className="bg-primary h-3 rounded-full"
style={{
width:`${percentage}%`
}}
/>


</div>


<div className="flex justify-between mt-2 text-sm">

<span>
{percentage}% Completed
</span>


<span>
GH₵ {balance.toFixed(2)} Remaining
</span>


</div>



</section>






<section className="lg:col-span-4 bg-surface-container-lowest rounded-xl p-stack-md">


<h3 className="font-headline-sm text-primary mb-4">

Quick Actions

</h3>


<Link
href="/portal/student/payments"
className="block p-4 border rounded-lg"
>

Pay Dues

</Link>


</section>








<section className="lg:col-span-12 bg-surface-container-lowest rounded-xl border overflow-hidden">


<div className="p-5 border-b">

<h3 className="font-headline-sm text-primary">

Recent Transactions

</h3>

</div>




<table className="w-full">


<thead>

<tr className="bg-surface">

<th className="p-4 text-left">
Date
</th>

<th className="p-4 text-left">
Amount
</th>


<th className="p-4 text-left">
Status
</th>


</tr>

</thead>




<tbody>


{
student.payments.map(payment=>(

<tr
key={payment.id}
className="border-t"
>


<td className="p-4">

{
new Date(payment.createdAt)
.toLocaleDateString()
}

</td>



<td className="p-4">

GH₵ {Number(payment.amount).toFixed(2)}

</td>



<td className="p-4">

{payment.status}

</td>



</tr>

))
}



{
student.payments.length===0 &&

<tr>

<td
colSpan="3"
className="p-5 text-center"
>

No transactions yet

</td>

</tr>

}


</tbody>



</table>


</section>




</div>

</div>


);

}