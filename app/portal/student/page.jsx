import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { getPageContent } from "@/lib/content/getPageContent";
import { ledgerFor, monthLabel } from "@/lib/dues";
import { EndingNotice, EnrollmentNotice } from "@/components/MembershipNotices";

export const metadata = { title: "Student Dashboard" };
export const dynamic = "force-dynamic";

const ghs = (n) => `GH₵ ${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmt = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Stat({ icon, label, value, sub, tone = "text-primary" }) {
  return (
    <div className="bg-surface-container-lowest rounded-xl p-stack-md border border-surface-variant soft-shadow">
      <div className="flex items-center gap-2 text-on-surface-variant mb-2">
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
        <span className="font-label-md text-label-md uppercase tracking-wider">{label}</span>
      </div>
      <p className={`font-headline-md text-headline-md ${tone}`}>{value}</p>
      {sub && <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{sub}</p>}
    </div>
  );
}

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const [student, ledger, memberText, payments, announcements] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, enrolledAt: true, membershipEndsAt: true } }),
    ledgerFor(session.user.id),
    getPageContent("member-messages"),
    prisma.payment.findMany({
      where: { userId: session.user.id, status: "SUCCESS" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, amount: true, createdAt: true, paymentType: true, paystackReference: true },
    }),
    prisma.announcement.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { id: true, title: true, body: true, createdAt: true, isUrgent: true, audience: true },
    }),
  ]);
  if (!student) redirect("/login");

  const owes = ledger.balance > 0;
  const owedTotal = Math.max(0, ledger.balance);
  const daysLeft = student.membershipEndsAt ? (student.membershipEndsAt - Date.now()) / 86400000 : null;
  const endingSoon = daysLeft !== null && daysLeft <= 122;
  const endDate = student.membershipEndsAt?.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const verse = memberText["member-messages.portal.verse"]?.trim();

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[1100px] mx-auto py-stack-lg space-y-stack-md">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
              Welcome back, {student.name.split(" ")[0]}
            </h1>
            {verse && <p className="font-body-md text-body-md text-on-surface-variant italic mt-1">{verse}</p>}
          </div>
          <Link
            href="/portal/student/payments"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[20px]">payments</span> Pay dues
          </Link>
        </header>

        {(endingSoon || !student.enrolledAt) && (
          <div className="space-y-3">
            {endingSoon && <EndingNotice content={memberText} date={endDate} amount={owedTotal} />}
            {!student.enrolledAt && <EnrollmentNotice content={memberText} />}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <Stat
            icon={owes ? "warning" : "task_alt"}
            label={owes ? "You owe" : "Dues"}
            value={owes ? ghs(ledger.balance) : ledger.paidThrough ? `Paid to ${monthLabel(ledger.paidThrough)}` : "All paid"}
            sub={
              owes
                ? `About ${ledger.monthsBehind} month${ledger.monthsBehind === 1 ? "" : "s"}`
                : ledger.balance < 0
                  ? `${ghs(-ledger.balance)} paid ahead`
                  : "Thank you!"
            }
            tone={owes ? "text-error" : "text-primary"}
          />
          <Stat
            icon="calendar_month"
            label="Dues per month"
            value={ledger.rate > 0 ? ghs(ledger.rate) : "None now"}
            sub={ledger.rate > 0 ? "this semester" : "No dues this month (holiday or not set)"}
          />
          <Stat
            icon="account_balance_wallet"
            label="Paid so far"
            value={ghs(ledger.paid)}
            sub={`${ledger.monthsBilled} month${ledger.monthsBilled === 1 ? "" : "s"} of dues so far`}
          />
          <Stat
            icon="school"
            label="Membership"
            value={endDate ? `Until ${fmt(student.membershipEndsAt)}` : "—"}
            sub={endDate ? "Your login closes then" : "Add your enrollment date"}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
          <section className="lg:col-span-2 bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow overflow-hidden">
            <div className="p-stack-md pb-3 flex justify-between items-center">
              <h2 className="font-headline-sm text-headline-sm text-primary">Latest announcements</h2>
              <Link href="/portal/student/announcements" className="text-secondary font-label-md text-label-md hover:underline">
                See all
              </Link>
            </div>
            {announcements.length === 0 ? (
              <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm">No announcements yet.</p>
            ) : (
              <ul className="divide-y divide-surface-variant">
                {announcements.map((a) => (
                  <li key={a.id} className="px-stack-md py-3">
                    <p className="font-body-md text-body-md text-on-surface font-semibold flex items-center gap-2 flex-wrap">
                      {a.isUrgent && <span className="px-2 py-0.5 rounded-full bg-error/10 text-error text-[12px]">Urgent</span>}
                      {a.audience === "STUDENTS" && <span className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-[12px]">Members</span>}
                      {a.title}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">{a.body}</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant/80 mt-1">{fmt(a.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow overflow-hidden">
            <h2 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3">Quick links</h2>
            <ul className="divide-y divide-surface-variant">
              {[
                ["/portal/student/payments", "payments", "Pay dues"],
                ["/portal/student/profile", "manage_accounts", "My profile & password"],
                ["/portal/student/announcements", "campaign", "Announcements"],
                ["/library", "menu_book", "Spiritual library"],
              ].map(([href, icon, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-3 px-stack-md py-3 hover:bg-surface-container-low transition-colors font-body-md text-body-md"
                  >
                    <span className="w-9 h-9 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{icon}</span>
                    </span>
                    <span className="flex-1 text-on-surface">{label}</span>
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">chevron_right</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-3 bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow overflow-hidden">
            <div className="p-stack-md pb-3 flex justify-between items-center">
              <h2 className="font-headline-sm text-headline-sm text-primary">Recent payments</h2>
              <Link href="/portal/student/payments" className="text-secondary font-label-md text-label-md hover:underline">
                Full history
              </Link>
            </div>
            {payments.length === 0 ? (
              <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm">No payments yet.</p>
            ) : (
              <ul className="divide-y divide-surface-variant">
                {payments.map((p) => (
                  <li key={p.id} className="px-stack-md py-3 flex items-center justify-between gap-3 font-body-sm text-body-sm">
                    <span>
                      {fmt(p.createdAt)}
                      <span className="text-on-surface-variant">
                        {" · "}
                        {p.paymentType === "DONATION" ? "Gift" : p.paystackReference.startsWith("MANUAL-") ? "Dues (cash / bank)" : "Dues (online)"}
                      </span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="font-semibold text-primary whitespace-nowrap">{ghs(p.amount)}</span>
                      <a href={`/api/receipts/${p.id}`} className="text-secondary hover:underline inline-flex items-center gap-1" aria-label={`Receipt for ${fmt(p.createdAt)}`}>
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
