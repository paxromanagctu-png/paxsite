// Notices about a student's membership, from Content Management → Member Messages.
// Used on the student dashboard and in the editor preview.
import { fillPlaceholders } from "@/lib/emailTemplates";
import EnrollmentForm from "@/components/EnrollmentForm";

export function EndingNotice({ content: c, date, amount, payHref = "/portal/student/payments" }) {
  return (
    <div className="rounded-xl border border-secondary/40 bg-secondary-container/20 p-4 flex gap-3">
      <span className="material-symbols-outlined text-secondary">event_upcoming</span>
      <div className="space-y-1 font-body-md text-body-md text-on-surface">
        <p>{fillPlaceholders(c["member-messages.portal.endingSoon"], { date })}</p>
        {amount > 0 && (
          <p>
            {fillPlaceholders(c["member-messages.portal.duesWarning"], { amount: String(amount), date })}{" "}
            <a href={payHref} className="text-primary font-semibold underline">Pay now</a>
          </p>
        )}
      </div>
    </div>
  );
}

export function EnrollmentNotice({ content: c, preview = false }) {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 space-y-3">
      <div>
        <p className="font-headline-sm text-[18px] text-primary">{c["member-messages.portal.addHeading"]}</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant">{c["member-messages.portal.addBody"]}</p>
      </div>
      <EnrollmentForm preview={preview} />
    </div>
  );
}
