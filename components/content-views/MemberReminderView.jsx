// Preview: dues reminder email and SMS (Content Management → Member Messages).
// Section ids must match the `anchor` of each group in lib/content/definitions/member-messages.js.
// Keys read by memberMessage(): c["member-messages.reminder.subject"], c["member-messages.reminder.heading"],
// c["member-messages.reminder.body"], c["member-messages.reminder.button"], c["member-messages.reminder.sms"]
import MessagePreview from "./parts/MessagePreview";

export default function MemberReminderView({ content }) {
  return <MessagePreview kind="reminder" content={content} id="reminder-email" />;
}
