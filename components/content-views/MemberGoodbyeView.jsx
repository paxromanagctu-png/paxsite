// Preview: goodbye email and SMS (Content Management → Member Messages).
// Keys read by memberMessage(): c["member-messages.goodbye.subject"], c["member-messages.goodbye.heading"],
// c["member-messages.goodbye.body"], c["member-messages.goodbye.button"], c["member-messages.goodbye.sms"]
import MessagePreview from "./parts/MessagePreview";

export default function MemberGoodbyeView({ content }) {
  return <MessagePreview kind="goodbye" content={content} id="goodbye-email" />;
}
