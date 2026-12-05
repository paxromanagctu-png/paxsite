// Preview: notices in the student portal and the login-closed message
// (Content Management → Member Messages → Portal notices).
// Keys: c["member-messages.portal.endingSoon"], c["member-messages.portal.duesWarning"],
// c["member-messages.portal.addHeading"], c["member-messages.portal.addBody"]
import { EndingNotice, EnrollmentNotice } from "@/components/MembershipNotices";
import { SAMPLE_VARS } from "./parts/MessagePreview";
import SecurityTip from "@/components/SecurityTip";

export default function MemberPortalView({ content: c, preview = false }) {
  return (
    <div id="portal-notices" className="py-8 px-4 max-w-[720px] mx-auto space-y-6 scroll-mt-24">
      <section className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Student dashboard, under the welcome</p>
        <p className="font-body-md text-body-md text-on-surface-variant italic">{c["member-messages.portal.verse"]}</p>
      </section>
      <section className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Student dashboard, in the last 4 months</p>
        <EndingNotice content={c} date={SAMPLE_VARS.date} amount={Number(SAMPLE_VARS.amount)} payHref="#" />
      </section>
      <section className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Student dashboard, if no enrollment date yet</p>
        <EnrollmentNotice content={c} preview={preview} />
      </section>
      <section className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Announcements page, at the top</p>
        <p className="font-body-md text-body-md text-on-surface-variant">{c["member-messages.portal.announcementsBody"]}</p>
        <span className="inline-block bg-primary/10 text-primary font-label-md text-label-md uppercase px-3 py-1 rounded-full text-[12px]">
          {c["member-messages.portal.membersOnly"]}
        </span>
      </section>
      <section className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Profile page, beside the details</p>
        <SecurityTip heading={c["member-messages.portal.securityHeading"]} body={c["member-messages.portal.securityBody"]} passwordChangedAt={null} />
      </section>
      <section id="login-closed" className="space-y-2">
        <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Login page, for a former member</p>
        <div className="max-w-[420px] p-3 bg-error-container text-on-error-container rounded-lg text-body-sm">{c["member-messages.portal.closed"]}</div>
      </section>
    </div>
  );
}
