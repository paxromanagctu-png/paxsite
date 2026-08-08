"use client";

import { useState, useMemo, useEffect } from "react";


export default function Page() {

  const [DUE_ITEMS, setDUE_ITEMS] = useState([]);

  const [selected, setSelected] = useState({});

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    async function fetchDues(){

      try {

        const response = await fetch("/api/student/dues");

        if(!response.ok){
          throw new Error("Failed fetching dues");
        }


        const data = await response.json();


        setDUE_ITEMS(data);



        // select first item automatically
        const defaultSelected = {};

        data.forEach((item,index)=>{

          defaultSelected[item.id] = index === 0;

        });


        setSelected(defaultSelected);



      } catch(error){

        console.error(error);

      } finally {

        setLoading(false);

      }

    }


    fetchDues();


  },[]);



  const toggleItem = (id)=>{

    setSelected((prev)=>({

      ...prev,

      [id]: !prev[id]

    }));

  };



  const total = useMemo(()=>{

    return DUE_ITEMS.reduce(

      (sum,item)=>

        selected[item.id]

        ? sum + Number(item.amount)

        : sum,

      0

    );


  },[selected,DUE_ITEMS]);



  if(loading){

    return (

      <div className="flex items-center justify-center min-h-screen bg-background">

        <p className="font-body-md text-on-surface-variant">
          Loading payments...
        </p>

      </div>

    );

  }

  return (
    <>
      <header className="md:hidden fixed top-0 w-full bg-surface-container-lowest border-b border-outline-variant/30 z-50 px-container-padding-mobile py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-2xl">menu</span>
          <span className="font-headline-sm text-headline-sm text-primary italic">Student Portal</span>
        </div>
        <img
          className="w-8 h-8 rounded-full object-cover border border-outline-variant"
          data-alt="A close-up portrait of a young African university student smiling softly. The lighting is warm and natural, creating a serene and approachable academic mood. The background is a gently blurred campus setting with hints of greenery and classical architecture."
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-vC6HukPqK0UmiSq-e2ARtqRoS8nhZnyjxBxgZTfZ0E8eMrU_kvox9GXo32VLldhKsOYn1_8MjugkF60u7ajqe4NFpGhgpSRKQxU7_v380qk36qIbB6vMk8OjO-E1kIWG1jPeDh29d8dT74x7RZ37n53rEMDwMhUb0aG1e-ARunsi_ffcLOeLEZc9jIfe6-3FsrMyV6f8jhQ5YCiYeexljhm0wUhVda8pzrj57gPoQnwwDaAGXsa69Q"
        />
      </header>

      <div className="flex-1 w-full md:ml-64 pt-20 md:pt-0 pb-20 px-container-padding-mobile md:px-container-padding-desktop bg-background min-h-screen">
        <div className="max-w-[1200px] mx-auto pt-stack-lg pb-stack-md border-b border-outline-variant/30 mb-stack-md">
          <h1 className="font-headline-xl text-headline-xl text-primary mb-2 hidden md:block">Payments & Dues</h1>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary mb-2 md:hidden">Payments & Dues</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Select your outstanding obligations below and proceed to a secure checkout. Your contributions sustain our spiritual and community initiatives.
          </p>
        </div>

        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <div className="lg:col-span-8 flex flex-col gap-stack-md">
            <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20">
              <h2 className="font-headline-md text-headline-md text-primary mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">checklist</span>
                Select Items to Pay
              </h2>
              <div className="space-y-4">
                {DUE_ITEMS.map((item)=>(
                  <label key={item.id} className="relative cursor-pointer group block">

                    <input
                    checked={!!selected[item.id]}
                    onChange={()=>toggleItem(item.id)}
                    className="peer sr-only"
                    type="checkbox"
                    />

                    <div className="flex items-start md:items-center p-4 rounded-xl border-2 border-outline-variant/30 bg-surface-container-lowest transition-all duration-200 hover:border-primary/40">

                    <div className="w-6 h-6 rounded-md border-2 border-outline flex items-center justify-center mr-4 peer-checked:border-primary peer-checked:bg-primary transition-colors flex-shrink-0 mt-1 md:mt-0">

                    <span className="material-symbols-outlined text-on-primary text-sm">
                    check
                    </span>

                    </div>


                    <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4">

                    <div>

                    <h3 className="font-label-md text-label-md text-primary tracking-normal font-semibold">
                    {item.title}
                    </h3>


                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {item.description}
                    </p>

                    </div>


                    <div className="font-headline-sm text-headline-sm text-primary whitespace-nowrap">

                    GHS {Number(item.amount).toFixed(2)}

                    </div>


                    </div>

                    </div>

                  </label>
                ))}
              </div>
            </section>

            <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-headline-md text-headline-md text-primary">Payment Method</h2>
                <div className="flex items-center gap-1 bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant/40">
                  <span className="material-symbols-outlined text-sm text-secondary">lock</span>
                  <span className="font-body-sm text-[12px] text-on-surface-variant font-medium">Secured Checkout</span>
                </div>
              </div>

              <div className="flex p-1 bg-surface-container-low rounded-xl mb-6 border border-outline-variant/30">
                <button className="flex-1 py-3 text-center rounded-lg bg-surface-container-lowest shadow-sm font-label-md text-label-md text-primary transition-all">
                  Mobile Money
                </button>
                <button className="flex-1 py-3 text-center rounded-lg font-label-md text-label-md text-on-surface-variant hover:text-primary transition-all">
                  Credit/Debit Card
                </button>
              </div>

              <form className="space-y-5">
                <div>
                  <label className="block font-label-md text-label-md text-primary mb-2">Network Provider</label>
                  <div className="relative">
                    <select className="w-full bg-surface appearance-none border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                      <option>MTN Mobile Money</option>
                      <option>Telecel Cash</option>
                      <option>AT Money</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                  </div>
                </div>
                <div>
                  <label className="block font-label-md text-label-md text-primary mb-2">Mobile Number</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-body-md text-on-surface-variant">+233</span>
                    <input
                      className="w-full bg-surface border border-outline-variant rounded-lg pl-16 pr-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      placeholder="XX XXX XXXX"
                      type="tel"
                    />
                  </div>
                </div>
                <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/40 flex items-start gap-3 mt-2">
                  <span className="material-symbols-outlined text-primary mt-0.5">info</span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    A prompt will be sent to your phone. Enter your PIN to authorize the transaction. Ensure you have sufficient balance.
                  </p>
                </div>
                <button
                  className="w-full bg-primary hover:bg-primary/90 text-on-primary font-headline-sm text-[18px] py-4 rounded-xl shadow-[0px_10px_30px_rgba(26,43,76,0.12)] transition-all duration-200 active:scale-[0.98] mt-6 flex justify-center items-center gap-2 group"
                  type="button"
                  disabled={total === 0}
                >
                  Pay GHS {total.toFixed(2)}
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
              </form>
            </section>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-stack-md">
            <aside className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20 sticky top-24">
              <h3 className="font-headline-sm text-headline-sm text-primary mb-4 pb-4 border-b border-outline-variant/30">Payment Summary</h3>
              <div className="space-y-3 mb-6">
                {DUE_ITEMS.map((item)=>(

                  <div
                    key={item.id}
                    className={`flex justify-between items-center font-body-md transition-opacity ${
                    selected[item.id] ? "" : "opacity-50"
                    }`}
                    >

                    <span className="text-on-surface-variant">
                    {item.title}
                    </span>


                    <span className="text-primary font-medium">

                    GHS {(selected[item.id] ? Number(item.amount) : 0).toFixed(2)}

                    </span>


                  </div>

                  ))}
              </div>
              <div className="pt-4 border-t border-outline-variant/30 flex justify-between items-end">
                <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Total to Pay</span>
                <span className="font-headline-lg text-[28px] text-primary">GHS {total.toFixed(2)}</span>
              </div>
            </aside>

            <aside className="relative bg-primary overflow-hidden rounded-2xl p-8 shadow-[0px_10px_30px_rgba(26,43,76,0.12)]">
              <div className="absolute -right-10 -bottom-10 opacity-10">
                <span className="material-symbols-outlined" style={{ fontSize: "160px", fontVariationSettings: "'FILL' 1" }}>
                  favorite
                </span>
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4 border border-secondary/30">
                  <span className="material-symbols-outlined text-secondary-container">volunteer_activism</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-surface-container-lowest mb-3">Why We Give</h3>
                <p className="font-body-sm text-body-sm text-surface-container-lowest/80 leading-relaxed mb-4">
                  "Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver." <br />
                  <span className="italic text-secondary-container mt-2 block">— 2 Corinthians 9:7</span>
                </p>
                <p className="font-body-sm text-body-sm text-surface-container-lowest/80 leading-relaxed">
                  Your dues and contributions directly fund our liturgical activities, academic seminars, welfare interventions, and charitable outreaches, ensuring the continuous growth of our community.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}