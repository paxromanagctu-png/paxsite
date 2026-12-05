import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import DuesPaymentForm from "@/components/DuesPaymentForm";

export const metadata = { title: "Payments & Dues" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const session = await getServerSession(authOptions);
  const payments = session?.user?.id
    ? await prisma.payment.findMany({
        where: { userId: session.user.id, paymentType: { in: ["DUES", "DONATION"] }, status: "SUCCESS" },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, amount: true, createdAt: true, paystackReference: true, paymentType: true },
      })
    : [];

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[1000px] mx-auto py-stack-lg space-y-stack-md">
        <header>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">Payments &amp; Dues</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Dues are paid monthly. Pay what you owe, a few months at once, or ahead — every contribution sustains our spiritual and community life.
          </p>
        </header>

        <section className="bg-surface-container-lowest rounded-xl border border-surface-variant p-stack-md">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">account_balance_wallet</span>
            Pay dues
          </h2>
          <DuesPaymentForm />
          <p className="text-[12px] text-on-surface-variant mt-4 flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">lock</span>
            Payments are processed securely by Paystack (card or mobile money).
          </p>
        </section>

        <section className="bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden">
          <h2 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3">Payment history</h2>
          {payments.length === 0 ? (
            <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm">No payments yet.</p>
          ) : (
            <ul className="divide-y divide-surface-variant">
              {payments.map((p) => (
                <li key={p.id} className="px-stack-md py-3 flex items-center justify-between gap-3 font-body-sm text-body-sm">
                  <span>
                    {p.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    <span className="text-on-surface-variant">
                      {" · "}
                      {p.paymentType === "DONATION"
                        ? "Gift to the society — thank you!"
                        : p.paystackReference.startsWith("MANUAL-")
                          ? "Cash / bank (recorded by exco)"
                          : "Online"}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-semibold text-primary whitespace-nowrap">GH₵ {Number(p.amount).toFixed(2)}</span>
                    <a
                      href={`/api/receipts/${p.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-outline-variant text-primary font-label-md text-label-md hover:bg-primary/5"
                      aria-label={`Download the receipt for ${p.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`}
                    >
                      <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                      <span className="hidden sm:inline">Receipt</span>
                    </a>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
