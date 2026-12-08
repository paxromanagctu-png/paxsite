import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { prisma } from "@/lib/prisma";
import { duesOverview, monthStart, monthLabel } from "@/lib/dues";
import { financeReport } from "@/lib/finance";
import { SOURCES } from "@/lib/financeCategories";
import { getSmsBalance, LOW_SMS_CREDITS } from "@/lib/arkesel";
import { groupLabel, groupsFor } from "@/lib/smsUtils";

export const metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

// Whole amounts without pesewas ("GH₵ 20"), others with two places ("GH₵ 1,040.50").
const ghs = (n) => {
  const v = Number(n || 0);
  const d = Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2;
  return `GH₵ ${v.toLocaleString("en-GH", { minimumFractionDigits: d, maximumFractionDigits: 2 })}`;
};
const DAY = 24 * 60 * 60 * 1000;

function when(date) {
  const d = new Date(date);
  const days = Math.floor((Date.now() - d.getTime()) / DAY);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (days < 1 && new Date().getDate() === d.getDate()) return `Today, ${time}`;
  if (days < 2) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Academic years run September to August (as on the Finance page).
function academicYearStart(now) {
  const y = now.getUTCMonth() >= 8 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return new Date(Date.UTC(y, 8, 1));
}
const monthKey = (d) => d.toISOString().slice(0, 7);
const income = (m) => m.dues + m.donations + m.offerings + m.other;

// The SMS account's credits. Arkesel (in Ghana) often takes 2-3 s to answer a
// server abroad, so wait up to 8 s, and keep the last good answer for 2 minutes
// so reloading the dashboard is quick. If Arkesel is slow, show the last known count.
let lastCredits = null; // { balance, at }
async function smsCredits() {
  if (lastCredits && Date.now() - lastCredits.at < 2 * 60 * 1000) return { balance: lastCredits.balance };
  const fresh = await Promise.race([
    getSmsBalance().catch(() => ({ balance: null })),
    new Promise((r) => setTimeout(() => r({ balance: null, slow: true }), 8000)),
  ]);
  if (fresh.balance != null) {
    lastCredits = { balance: fresh.balance, at: Date.now() };
    return { balance: fresh.balance };
  }
  return { balance: lastCredits?.balance ?? null };
}

async function loadDashboard() {
  const now = new Date();
  const thisMonth = monthStart(now);
  const in60 = new Date(now.getTime() + 60 * DAY);
  const yearFrom = academicYearStart(now);
  const sixMonths = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
  const [
    dues, pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, payments,
    finance, sms, scheduled, sends, taps,
  ] = await Promise.all([
    duesOverview(now),
    // Same rule as the Member Approvals page: everyone waiting, oldest first.
    prisma.user.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, select: { name: true, createdAt: true } }),
    prisma.contactMessage.count({ where: { read: false } }),
    prisma.historyEntry.count({ where: { status: "PENDING" } }),
    prisma.payment.aggregate({ where: { paymentType: "DONATION", status: "SUCCESS", createdAt: { gte: thisMonth } }, _sum: { amount: true }, _count: true }),
    prisma.user.count({ where: { role: "STUDENT", status: "APPROVED", membershipEndsAt: { gte: now, lte: in60 } } }),
    prisma.user.count({ where: { role: "STUDENT", status: "APPROVED", membershipEndsAt: null } }),
    prisma.newsletterSubscriber.count(),
    prisma.announcement.count({ where: { status: "DRAFT" } }),
    prisma.payment.findMany({
      where: { status: "SUCCESS" },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { id: true, amount: true, paymentType: true, donorName: true, isAnonymous: true, createdAt: true, user: { select: { name: true } } },
    }),
    financeReport({ from: yearFrom < sixMonths ? yearFrom : sixMonths, to: now }),
    smsCredits(),
    prisma.scheduledSend.findMany({
      where: { status: { in: ["PENDING", "SENDING", "FAILED"] }, OR: [{ status: { not: "FAILED" } }, { sentAt: { gte: new Date(now.getTime() - 7 * DAY) } }] },
      orderBy: { sendAt: "asc" },
      take: 4,
      select: { id: true, channel: true, sendAt: true, status: true, emailTo: true, smsTo: true, extra: true, result: true, announcement: { select: { title: true } } },
    }),
    prisma.messageLog.findMany({
      orderBy: { sentAt: "desc" },
      take: 4,
      select: { id: true, channel: true, recipientCount: true, successCount: true, sentAt: true, announcement: { select: { title: true } } },
    }),
    prisma.announcementLink.aggregate({ _sum: { clicks: true } }),
  ]);

  // Finance: this academic year, this month, and the last six months for the chart.
  const ay = monthKey(yearFrom);
  const yearMonths = finance.months.filter((m) => m.month >= ay);
  const year = {
    income: yearMonths.reduce((n, m) => n + income(m), 0),
    spending: yearMonths.reduce((n, m) => n + m.spending, 0),
    sources: Object.keys(SOURCES).map((k) => ({ key: k, ...SOURCES[k], total: yearMonths.reduce((n, m) => n + m[k], 0) })),
  };
  const current = finance.months.find((m) => m.month === monthKey(now)) || { dues: 0, donations: 0, offerings: 0, other: 0, spending: 0 };
  const chart = finance.months.filter((m) => m.month >= monthKey(sixMonths));

  return {
    dues, pending: pending.length, waiting: pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, payments,
    money: { year, month: { income: income(current), spending: current.spending }, chart, yearLabel: `${yearFrom.getUTCFullYear()}/${String(yearFrom.getUTCFullYear() + 1).slice(2)}` },
    sms: { balance: sms.balance ?? null, low: sms.balance != null && sms.balance < LOW_SMS_CREDITS(), configured: Boolean(process.env.ARKESEL_API_KEY) },
    scheduled, sends, taps: taps._sum.clicks || 0,
  };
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
            <span className="material-symbols-outlined text-[20px]">campaign</span> New message
          </Link>
          <Link href="/portal/admin/finance" className="inline-flex items-center gap-2 px-4 py-2.5 border border-primary text-primary rounded-full font-label-md text-label-md">
            <span className="material-symbols-outlined text-[20px]">account_balance</span> Finance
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

const card = "bg-surface-container-lowest rounded-xl border border-surface-variant soft-shadow";

function CardHead({ title, href, link = "Open" }) {
  return (
    <div className="p-stack-md pb-3 flex justify-between items-center gap-3">
      <h3 className="font-headline-sm text-headline-sm text-primary">{title}</h3>
      {href && (
        <Link href={href} className="text-secondary font-label-md text-label-md hover:underline inline-flex items-center gap-0.5 shrink-0">
          {link} <span className="material-symbols-outlined text-[18px]">chevron_right</span>
        </Link>
      )}
    </div>
  );
}

/** Money in and out over the last months: paired bars, values on hover and in the table under it. */
function MoneyChart({ months }) {
  const max = Math.max(1, ...months.map((m) => Math.max(m.dues + m.donations + m.offerings + m.other, m.spending)));
  const label = (k) => new Date(`${k}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return (
    <figure>
      <div className="flex items-center gap-4 mb-2 font-body-sm text-body-sm text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-secondary" />Money in</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-outline" />Money out</span>
      </div>
      <div className="flex items-end gap-3 h-32 border-b border-outline-variant" role="img" aria-label="Money in and out, month by month">
        {months.map((m) => {
          const inn = m.dues + m.donations + m.offerings + m.other;
          return (
            <div key={m.month} className="flex-1 flex items-end justify-center gap-[2px] h-full">
              <div className="w-1/3 max-w-[18px] rounded-t-[4px] bg-secondary" style={{ height: `${(inn / max) * 100}%`, minHeight: inn ? 2 : 0 }} title={`${label(m.month)}: in ${ghs(inn)}`} />
              <div className="w-1/3 max-w-[18px] rounded-t-[4px] bg-outline" style={{ height: `${(m.spending / max) * 100}%`, minHeight: m.spending ? 2 : 0 }} title={`${label(m.month)}: out ${ghs(m.spending)}`} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-1">
        {months.map((m) => (
          <span key={m.month} className="flex-1 text-center font-body-sm text-[12px] text-on-surface-variant">{label(m.month)}</span>
        ))}
      </div>
    </figure>
  );
}

function Dashboard({ data }) {
  const { dues, pending, unread, stories, donations, ending, noEnrollment, subscribers, drafts, payments, money, sms } = data;
  const s = dues.stats;
  const todo = [
    pending > 0 && {
      href: "/portal/admin/approvals",
      icon: "how_to_reg",
      urgent: true,
      text: `${pending} ${pending === 1 ? "person" : "people"} waiting to be accepted as member${pending === 1 ? "" : "s"}`,
      sub: `${data.waiting
        .slice(0, 3)
        .map((u) => u.name)
        .join(", ")}${pending > 3 ? ` and ${pending - 3} more` : ""} · waiting since ${when(data.waiting[0].createdAt)}`,
    },
    data.needsTwoFactor && { href: "/portal/admin/admins", icon: "phonelink_lock", text: "Turn on two-step sign-in to protect your admin account" },
    unread > 0 && { href: "/portal/admin/messages", icon: "mail", text: `${unread} unread message${unread === 1 ? "" : "s"}` },
    stories > 0 && { href: "/portal/admin/content/history", icon: "history_edu", text: `${stories} shared stor${stories === 1 ? "y" : "ies"} to review` },
    sms.low && { href: "/portal/admin/announcements", icon: "sms", text: `SMS credits are low: ${sms.balance} left. Top up the Arkesel account` },
    data.scheduled.some((j) => j.status === "FAILED") && { href: "/portal/admin/announcements", icon: "error", text: "A scheduled send failed this week" },
    !dues.rates.length && { href: "/portal/admin/dues", icon: "payments", text: "Dues haven't been set yet: add the current semester" },
    noEnrollment > 0 && { href: "/portal/admin/dues", icon: "event", text: `${noEnrollment} member${noEnrollment === 1 ? " has" : "s have"} no enrollment date` },
    ending > 0 && { href: "/portal/admin/dues", icon: "school", text: `${ending} membership${ending === 1 ? "" : "s"} ending in the next 60 days` },
    drafts > 0 && { href: "/portal/admin/announcements", icon: "edit_note", text: `${drafts} draft announcement${drafts === 1 ? "" : "s"}` },
  ].filter(Boolean);

  const net = money.year.income - money.year.spending;
  const monthNet = money.month.income - money.month.spending;
  const sourcesWithMoney = money.year.sources.filter((x) => x.total > 0);


  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter mb-stack-md">
        <Stat icon="groups" label="Members" value={s.members} sub={`${subscribers} newsletter subscriber${subscribers === 1 ? "" : "s"}`} href="/portal/admin/dues" />
        <Stat
          icon="account_balance"
          label="Money in this month"
          value={ghs(money.month.income)}
          sub={`${ghs(money.month.spending)} out · ${monthNet < 0 ? "short" : "kept"} ${ghs(Math.abs(monthNet))}`}
          href="/portal/admin/finance"
        />
        <Stat
          icon="warning"
          label="Dues outstanding"
          value={ghs(s.outstanding)}
          sub={`${s.owing} owing · ${s.upToDate} up to date`}
          tone={s.outstanding > 0 ? "text-error" : "text-primary"}
          href="/portal/admin/dues"
        />
        <Stat
          icon="sms"
          label="SMS credits"
          value={sms.balance ?? "–"}
          sub={!sms.configured ? "SMS isn't set up" : sms.balance == null ? "Couldn't check right now" : sms.low ? "Low: top up soon" : "One per person per text"}
          tone={sms.low ? "text-error" : "text-primary"}
          href="/portal/admin/announcements"
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-stack-md">
        <section className={`lg:col-span-2 ${card}`}>
          <CardHead title={`Finance · academic year ${money.yearLabel}`} href="/portal/admin/finance" />
          <div className="px-stack-md pb-stack-md grid grid-cols-1 md:grid-cols-5 gap-stack-md">
            <div className="md:col-span-2 space-y-3">
              <div>
                <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">{net < 0 ? "Short" : "Kept"} after spending</p>
                <p className={`font-headline-lg text-headline-lg-mobile md:text-headline-lg ${net < 0 ? "text-error" : "text-primary"}`}>{ghs(Math.abs(net))}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 font-body-sm text-body-sm">
                <div>
                  <p className="text-on-surface-variant">Money in</p>
                  <p className="font-semibold text-primary">{ghs(money.year.income)}</p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Money out</p>
                  <p className="font-semibold text-primary">{ghs(money.year.spending)}</p>
                </div>
              </div>
              {sourcesWithMoney.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {sourcesWithMoney.map((x) => (
                    <li key={x.key} className="flex items-center gap-2 font-body-sm text-body-sm">
                      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: x.color }} />
                      <span className="flex-1 text-on-surface">{x.label}</span>
                      <span className="text-on-surface-variant">{ghs(x.total)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="md:col-span-3">
              {money.chart.some((m) => m.spending || m.dues || m.donations || m.offerings || m.other) ? (
                <MoneyChart months={money.chart} />
              ) : (
                <p className="h-full min-h-32 flex items-center justify-center text-center text-on-surface-variant font-body-sm text-body-sm rounded-lg bg-surface-container-low p-4">
                  No money recorded in the last six months yet. Payments and money recorded on the Finance page show here.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className={`${card} overflow-hidden`}>
          <CardHead title="Needs your attention" />
          {todo.length === 0 ? (
            <p className="px-stack-md pb-stack-md text-on-surface-variant font-body-sm text-body-sm flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">task_alt</span> All caught up. Well done!
            </p>
          ) : (
            <ul className="divide-y divide-surface-variant">
              {todo.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex items-center gap-3 px-stack-md py-3 hover:bg-surface-container-low transition-colors font-body-sm text-body-sm">
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${t.urgent ? "bg-error/10 text-error" : "bg-secondary/10 text-secondary"}`}>
                      <span className="material-symbols-outlined text-[20px]">{t.icon}</span>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className={`block ${t.urgent ? "font-semibold text-on-surface" : "text-on-surface"}`}>{t.text}</span>
                      {t.sub && <span className="block text-on-surface-variant line-clamp-2">{t.sub}</span>}
                    </span>
                    <span className="material-symbols-outlined text-on-surface-variant text-[20px]">chevron_right</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter mb-stack-md">
        <section className={`lg:col-span-2 ${card} overflow-hidden`}>
          <CardHead title="Announcements & SMS" href="/portal/admin/announcements" />
          <div className="grid grid-cols-1 md:grid-cols-2 md:divide-x divide-surface-variant">
            <div className="px-stack-md pb-stack-md">
              <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-2">Scheduled</p>
              {data.scheduled.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">Nothing scheduled.</p>
              ) : (
                <ul className="space-y-2.5">
                  {data.scheduled.map((j) => {
                    const email = j.channel === "EMAIL";
                    const who = [groupLabel(groupsFor(email ? j.emailTo : j.smsTo, email ? "email" : "sms")), j.extra?.length && `${j.extra.length} added`].filter(Boolean).join(" + ");
                    return (
                      <li key={j.id} className="flex gap-2.5 font-body-sm text-body-sm">
                        <span className={`material-symbols-outlined text-[20px] ${j.status === "FAILED" ? "text-error" : "text-secondary"}`}>{j.status === "FAILED" ? "error" : "schedule_send"}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-on-surface">{j.announcement.title}</span>
                          <span className={j.status === "FAILED" ? "text-error" : "text-on-surface-variant"}>
                            {email ? "Email" : "SMS"}
                            {who && ` to ${who}`} · {j.status === "FAILED" ? "failed" : when(j.sendAt)}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="px-stack-md pb-stack-md border-t md:border-t-0 border-surface-variant pt-stack-md md:pt-0">
              <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-2">Recently sent</p>
              {data.sends.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">Nothing sent yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {data.sends.map((m) => (
                    <li key={m.id} className="flex gap-2.5 font-body-sm text-body-sm">
                      <span className="material-symbols-outlined text-[20px] text-on-surface-variant">{m.channel === "EMAIL" ? "mail" : "sms"}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-on-surface">{m.announcement.title}</span>
                        <span className="text-on-surface-variant">
                          {m.successCount} of {m.recipientCount} · {when(m.sentAt)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {data.taps > 0 && (
                <p className="mt-3 font-body-sm text-body-sm text-on-surface-variant inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[18px]">link</span>
                  {data.taps} tap{data.taps === 1 ? "" : "s"} on links in texts
                </p>
              )}
            </div>
          </div>
        </section>

        <section className={`${card} overflow-hidden`}>
          <CardHead title="Latest payments" href="/portal/admin/finance" link="All" />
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
      </div>

    </>
  );
}
