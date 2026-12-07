import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { duesOverview, monthStart, monthLabel } from "@/lib/dues";
import { auditAction, actorName, TONE_CLASSES } from "@/lib/auditActions";

export const metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

const ghs = (n) => `GH₵ ${Number(n || 0).toLocaleString("en-GH", { maximumFractionDigits: 2 })}`;
const DAY = 24 * 60 * 60 * 1000;

function when(date) {
  const d = new Date(date);
  const days = Math.floor((Date.now() - d.getTime()) / DAY);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (days < 1 && new Date().getDate() === d.getDate()) return `Today, ${time}`;
  if (days < 2) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

async function loadDashboard() {
  const now = new Date();
  const thisMonth = monthStart(now);
  const in60 = new Date(now.getTime() + 60 * DAY);
  const [dues, pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, activity, payments] = await Promise.all([
    duesOverview(now),
    prisma.user.count({ where: { role: "STUDENT", status: "PENDING" } }),
    prisma.contactMessage.count({ where: { read: false } }),
    prisma.historyEntry.count({ where: { status: "PENDING" } }),
    prisma.payment.aggregate({ where: { paymentType: "DONATION", status: "SUCCESS", createdAt: { gte: thisMonth } }, _sum: { amount: true }, _count: true }),
    prisma.user.count({ where: { role: "STUDENT", status: "APPROVED", membershipEndsAt: { gte: now, lte: in60 } } }),
    prisma.user.count({ where: { role: "STUDENT", status: "APPROVED", membershipEndsAt: null } }),
    prisma.newsletterSubscriber.count(),
    prisma.announcement.count({ where: { status: "DRAFT" } }),
    prisma.auditLog.findMany({ orderBy: { timestamp: "desc" }, take: 8, include: { actor: { select: { name: true } } } }),
    prisma.payment.findMany({
      where: { status: "SUCCESS" },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, amount: true, paymentType: true, donorName: true, isAnonymous: true, createdAt: true, user: { select: { name: true } } },
    }),
  ]);
  return { dues, pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, activity, payments };
}

function Stat({ icon, label, value, sub, href, tone = "text-primary" }) {
  const body = (
    <>
      <div className="flex items-center gap-2 text-on-surface-variant mb-2">
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
        <span className="font-label-md text-label-md uppercase tracking-wider">{label}</span>
      </div>
      <p className={`font-headline-lg text-headline-lg-mobile md:text-headline-lg ${tone}`}>{value}</p>
      {sub && <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{sub}</p>}
    </>
  );
  const cls = "bg-surface-container-lowest rounded-xl p-stack-md border border-surface-variant soft-shadow block";
  return href ? (
    <Link href={href} className={`${cls} hover:border-primary/40 transition-colors`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export default async function Page() {
  const session = await getServerSession(authOptions);
  const firstName = session?.user?.name || "";
  let data;
  try {
    data = await loadDashboard();
    const me = await prisma.user.findUnique({ where: { id: session.user.id }, select: { twoFactorEnabledAt: true } });
    data.needsTwoFactor = Boolean(me && !me.twoFactorEnabledAt);
  } catch (err) {
    console.error("[dashboard]", err);
    data = null;
  }

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-md flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary">
            {firstName ? `Welcome back, ${firstName}` : "Executive Overview"}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">Here is how the society is doing today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/portal/admin/announcements" className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">campaign</span> New announcement
          </Link>
          <a href="/api/admin/dues/export?format=pdf" className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span> Dues report (PDF)
          </a>
        </div>
      </header>

      {!data ? (
        <p className="rounded-xl bg-error/10 text-error p-4">Couldn&apos;t load the figures right now. Please reload the page.</p>
      ) : (
        <Dashboard data={data} />
      )}
    </div>
  );
}

function Dashboard({ data }) {
  const { dues, pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, activity, payments } = data;
  const s = dues.stats;
  const todo = [
    data.needsTwoFactor && { href: "/portal/admin/admins", icon: "phonelink_lock", text: "Turn on two-step sign-in to protect your admin account" },
    pending > 0 && { href: "/portal/admin/approvals", icon: "how_to_reg", text: `${pending} registration${pending === 1 ? "" : "s"} waiting for approval` },
    unread > 0 && { href: "/portal/admin/messages", icon: "mail", text: `${unread} unread message${unread === 1 ? "" : "s"}` },
    stories > 0 && { href: "/portal/admin/content/history", icon: "history_edu", text: `${stories} shared stor${stories === 1 ? "y" : "ies"} to review` },
    !dues.rates.length && { href: "/portal/admin/dues", icon: "payments", text: "Dues haven't been set yet: add the current semester" },
    noEnrollment > 0 && { href: "/portal/admin/dues", icon: "event", text: `${noEnrollment} member${noEnrollment === 1 ? " has" : "s have"} no enrollment date` },
    ending > 0 && { href: "/portal/admin/dues", icon: "school", text: `${ending} membership${ending === 1 ? "" : "s"} ending in the next 60 days` },
    drafts > 0 && { href: "/portal/admin/announcements", icon: "edit_note", text: `${drafts} draft announcement${drafts === 1 ? "" : "s"}` },
  ].filter(Boolean);

  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter mb-stack-md">
        <Stat icon="groups" label="Members" value={s.members} sub={`${subscribers} newsletter subscriber${subscribers === 1 ? "" : "s"}`} href="/portal/admin/dues" />
        <Stat
          icon="account_balance_wallet"
          label="Dues this month"
          value={ghs(s.collectedThisMonth)}
          sub={dues.current ? `${ghs(dues.current.amount)} per member per month` : dues.rates.length ? "Holiday: no dues this month" : "Dues not set yet"}
          href="/portal/admin/dues"
        />
        <Stat
          icon="warning"
          label="Outstanding"
          value={ghs(s.outstanding)}
          sub={`${s.owing} owing · ${s.upToDate} up to date`}
          tone={s.outstanding > 0 ? "text-error" : "text-primary"}
          href="/portal/admin/dues"
        />
        <Stat
          icon="volunteer_activism"
          label="Gifts this month"
          value={ghs(donations._sum.amount)}
          sub={`${donations._count} gift${donations._count === 1 ? "" : "s"} in ${monthLabel(new Date())}`}
          href="/portal/admin/donations"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <section className="lg:col-span-1 bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow overflow-hidden">
          <h3 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3">Needs your attention</h3>
          {todo.length === 0 ? (
            <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">task_alt</span> All caught up. Well done!
            </p>
          ) : (
            <ul className="divide-y divide-surface-variant">
              {todo.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex items-center gap-3 px-stack-md py-3 hover:bg-surface-container-low transition-colors font-body-sm text-body-sm">
                    <span className="w-9 h-9 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{t.icon}</span>
                    </span>
                    <span className="flex-1 text-on-surface">{t.text}</span>
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">chevron_right</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <h3 className="font-headline-sm text-headline-sm text-primary p-stack-md pb-3 border-t border-surface-variant">Latest payments</h3>
          {payments.length === 0 ? (
            <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm">No payments yet.</p>
          ) : (
            <ul className="divide-y divide-surface-variant pb-2">
              {payments.map((p) => (
                <li key={p.id} className="px-stack-md py-2.5 flex items-center justify-between gap-3 font-body-sm text-body-sm">
                  <span className="min-w-0">
                    <span className="block truncate text-on-surface">
                      {p.paymentType === "DUES" ? p.user?.name || "Member" : p.isAnonymous ? "Anonymous" : p.donorName || p.user?.name || "Donor"}
                    </span>
                    <span className="text-on-surface-variant">
                      {p.paymentType === "DUES" ? "Dues" : "Gift"} · {when(p.createdAt)}
                    </span>
                  </span>
                  <span className="font-semibold text-primary whitespace-nowrap">{ghs(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-2 bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow overflow-hidden">
          <div className="p-stack-md pb-3 flex justify-between items-center">
            <h3 className="font-headline-sm text-headline-sm text-primary">Recent activity</h3>
            <Link href="/portal/admin/audit-log" className="text-secondary font-label-md text-label-md hover:underline">
              View all
            </Link>
          </div>
          {activity.length === 0 ? (
            <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm">Nothing recorded yet.</p>
          ) : (
            <ul className="divide-y divide-surface-variant">
              {activity.map((log) => {
                const a = auditAction(log.action);
                return (
                  <li key={log.id} className="px-stack-md py-3 flex gap-3 items-start">
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${TONE_CLASSES[a.tone || "neutral"]}`}>
                      <span className="material-symbols-outlined text-[20px]">{a.icon}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-body-md text-body-md text-on-surface">
                        <span className="font-semibold text-primary">{actorName(log.action, log.actor)}</span> · {a.label}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant break-words">{log.target}</p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant/80 mt-0.5">{when(log.timestamp)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
