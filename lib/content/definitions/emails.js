// Every automatic email the platform sends to members and visitors, in one place.
// Announcement emails are edited under Announcements; dues reminders and goodbyes
// under Member Messages. Each group's `anchor` is an id in components/content-views/EmailsView.jsx.
// Placeholders are filled in when the email is sent: see EMAIL_KINDS below.

export const EMAIL_KINDS = {
  registered: { label: "Registration received", to: "the student, right after they register", vars: ["name"] },
  approved: { label: "Account approved", to: "the student, when an admin approves them", vars: ["name"] },
  rejected: { label: "Registration not approved", to: "the student, when an admin rejects them", vars: ["name"] },
  passwordReset: { label: "Password reset link", to: "anyone who asks to reset their password", vars: ["name", "minutes"] },
  passwordChanged: { label: "Password changed", to: "a member whose password has just changed", vars: ["name", "date"] },
  emailChanged: { label: "Email address changed", to: "a member's old address when their email is changed", vars: ["name", "email"] },
  duesReceipt: { label: "Dues receipt", to: "a member after they pay dues", vars: ["name", "amount", "reference", "date", "standing"] },
  donationReceipt: { label: "Thank-you for a gift", to: "a donor after they give online", vars: ["name", "amount", "reference", "date"] },
  contactReply: { label: "Message received", to: "someone who writes through the Contact page", vars: ["name", "subject"] },
  newsletterWelcome: { label: "Newsletter welcome", to: "a new newsletter subscriber", vars: ["name"] },
  twoFactorChanged: { label: "Two-step sign-in changed", to: "an admin when two-step sign-in is turned on or off, new recovery codes are made, or a passkey is added or removed", vars: ["name", "change", "date"] },
  adminInvite: { label: "Admin invitation", to: "someone an admin invites to join the admin team", vars: ["name", "inviter", "days"] },
};

const VAR_HELP = {
  name: "{name} their name",
  amount: "{amount} the amount in GHS",
  reference: "{reference} the payment reference",
  date: "{date} the date",
  minutes: "{minutes} how long the link works",
  subject: "{subject} the subject they wrote",
  email: "{email} the new email address",
  standing: "{standing} where their dues stand (worded below)",
  inviter: "{inviter} the admin who invited them",
  days: "{days} how many days the link works",
  change: "{change} what changed, e.g. “turned on”",
};

const email = (kind, { subject, heading, body, button }) => ({
  id: kind,
  label: EMAIL_KINDS[kind].label,
  anchor: `email-${kind}`,
  fields: [
    {
      key: `emails.${kind}.subject`,
      label: "Subject",
      type: "text",
      maxLength: 100,
      default: subject,
      hint: `Sent to ${EMAIL_KINDS[kind].to}.`,
    },
    { key: `emails.${kind}.heading`, label: "Greeting", type: "text", maxLength: 80, default: heading },
    {
      key: `emails.${kind}.body`,
      label: "Message",
      type: "textarea",
      maxLength: 1000,
      default: body,
      hint: `You can use ${EMAIL_KINDS[kind].vars.map((v) => VAR_HELP[v]).join(", ")}.`,
    },
    ...(button === undefined ? [] : [{ key: `emails.${kind}.button`, label: "Button", type: "text", maxLength: 40, optional: true, default: button }]),
  ],
});

const withFields = (group, extra) => ({ ...group, fields: [...group.fields, ...extra] });

const emails = {
  slug: "emails",
  title: "Emails",
  path: "/portal/student",
  icon: "forward_to_inbox",
  description: "The automatic emails: registration, approval, password reset, receipts, contact replies, the newsletter welcome and admin invitations.",
  views: [{ id: "main", label: "All emails", bare: true }],
  groups: [
    email("registered", {
      subject: "We've received your registration",
      heading: "Welcome, {name}!",
      body: "Thank you for registering with Pax Romana GCTU. An executive will check your details shortly, and we'll email you as soon as your account is approved.\n\nWe're glad you're here.",
    }),
    email("approved", {
      subject: "Your Pax Romana GCTU account is approved",
      heading: "Welcome to the family, {name}!",
      body: "Your student portal account has been approved. You can now sign in to see announcements, your dues and your membership details.",
      button: "Sign in",
    }),
    email("rejected", {
      subject: "About your Pax Romana GCTU registration",
      heading: "Hi {name},",
      body: "We weren't able to approve your registration with the details provided.\n\nIf you think this is a mistake, please speak to any executive, or register again with your correct student details.",
    }),
    email("passwordReset", {
      subject: "Reset your Pax Romana GCTU password",
      heading: "Hi {name},",
      body: "We received a request to reset your password. Use the button below to choose a new one. The link works for {minutes} minutes and only once.\n\nIf you didn't ask for this, you can ignore this email — your password stays the same.",
      button: "Choose a new password",
    }),
    email("passwordChanged", {
      subject: "Your password was changed",
      heading: "Hi {name},",
      body: "Your Pax Romana GCTU password was changed on {date}.\n\nIf this was you, there's nothing more to do. If it wasn't, please reset your password straight away and let an executive know.",
      button: "Reset my password",
    }),
    email("emailChanged", {
      subject: "Your Pax Romana GCTU email was changed",
      heading: "Hi {name},",
      body: "The email address on your Pax Romana GCTU account was just changed to {email}.\n\nIf this was you, there's nothing more to do. If it wasn't, please contact an executive straight away.",
    }),
    withFields(
      email("duesReceipt", {
        subject: "Thank you — we've received your dues",
        heading: "Thank you, {name}!",
        body: "We've received your dues payment of GHS {amount} on {date}.\n\n{standing}\n\nReference: {reference}",
        button: "See my dues",
      }),
      [
        { key: "emails.duesReceipt.paidUp", label: "{standing} when paid up", type: "text", maxLength: 160, default: "You're paid up to {month}. Thank you for your faithfulness!", hint: "{month} is the last month covered." },
        { key: "emails.duesReceipt.owing", label: "{standing} when they still owe", type: "text", maxLength: 160, default: "Your remaining balance is GHS {balance}.", hint: "{balance} is what they still owe." },
        { key: "emails.duesReceipt.gift", label: "Added when part was a gift", type: "text", maxLength: 160, default: "GHS {gift} of this was a gift to the society — thank you for your generosity!", hint: "{gift} is the gift amount." },
      ]
    ),
    email("donationReceipt", {
      subject: "Thank you for your generous gift",
      heading: "Thank you, {name}!",
      body: "Your gift of GHS {amount} on {date} has reached us. It helps sustain the spiritual and community life of Pax Romana GCTU, and we are truly grateful.\n\nMay God bless you abundantly.\n\nReference: {reference}",
    }),
    email("contactReply", {
      subject: "We've received your message",
      heading: "Hi {name},",
      body: "Thank you for getting in touch about “{subject}”. Your message has reached the executive committee and we'll reply as soon as we can.\n\nPeace be with you.",
    }),
    email("newsletterWelcome", {
      subject: "Welcome to the Pax Romana GCTU newsletter",
      heading: "You're on the list!",
      body: "Thank you for subscribing. You'll receive our announcements, events and reflections by email.\n\nYou can unsubscribe at any time with the link at the bottom of every email.",
      button: "Visit our website",
    }),
    email("twoFactorChanged", {
      subject: "Two-step sign-in was changed on your account",
      heading: "Hi {name},",
      body: "Two-step sign-in on your Pax Romana GCTU account was {change} on {date}.\n\nIf this was you, there's nothing more to do. If it wasn't, reset your password straight away and tell another admin.",
      button: "Reset my password",
    }),
    email("adminInvite", {
      subject: "You're invited to help run Pax Romana GCTU",
      heading: "Hi {name},",
      body: "{inviter} has invited you to join the Pax Romana GCTU admin team. As an admin you'll help approve members, share announcements, manage dues and keep the website up to date.\n\nUse the button below to set up your admin account. The link works for {days} days and only once.\n\nIf you weren't expecting this, you can ignore this email.",
      button: "Accept the invitation",
    }),
    {
      id: "common",
      label: "Every email",
      anchor: "email-common",
      fields: [
        {
          key: "emails.common.footer",
          label: "Footer",
          type: "textarea",
          maxLength: 200,
          default: "Liberation For Peace — Pax Romana GCTU",
          hint: "Shown at the bottom of every email above. Announcement emails have their own footer.",
        },
        { key: "emails.common.unsubscribe", label: "Unsubscribe link text", type: "text", maxLength: 40, default: "Unsubscribe", hint: "Added to emails sent to newsletter subscribers." },
      ],
    },
    {
      id: "unsubscribe",
      label: "Unsubscribe page",
      anchor: "email-unsubscribe",
      fields: [
        { key: "emails.unsubscribe.heading", label: "Heading", type: "text", maxLength: 60, default: "Unsubscribe from our newsletter?" },
        { key: "emails.unsubscribe.body", label: "Message", type: "textarea", maxLength: 300, default: "You'll stop receiving our announcements by email. You can subscribe again at any time." },
        { key: "emails.unsubscribe.button", label: "Button", type: "text", maxLength: 30, default: "Unsubscribe" },
        { key: "emails.unsubscribe.done", label: "After unsubscribing", type: "textarea", maxLength: 300, default: "You've been unsubscribed. We'll miss you — God bless!" },
        { key: "emails.unsubscribe.invalid", label: "If the link is broken", type: "textarea", maxLength: 300, default: "This unsubscribe link isn't valid. Please use the link from your most recent email." },
      ],
    },
  ],
};

export default emails;
