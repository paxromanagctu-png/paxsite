// Messages members get about their membership: the dues reminder before their
// login closes, the goodbye when it closes, and the notices in the student portal.
// Placeholders: {name}, {date} (end date), {amount} (unpaid dues), {link} (payment page, SMS only).

const PLACEHOLDERS = "You can use {name}, {date} and {amount}.";

const memberMessages = {
  slug: "member-messages",
  title: "Member Messages",
  path: "/portal/student",
  icon: "mark_email_unread",
  description: "The dues reminder and goodbye messages sent when a student's membership is ending, and the notices in the student portal.",
  views: [
    { id: "main", label: "Dues reminder", bare: true },
    { id: "goodbye", label: "Goodbye", bare: true },
    { id: "portal", label: "Portal notices", bare: true },
    { id: "receipt", label: "Payment receipt", bare: true },
  ],
  groups: [
    {
      id: "reminder",
      label: "Dues reminder (email & SMS)",
      anchor: "reminder-email",
      fields: [
        {
          key: "member-messages.reminder.subject",
          label: "Email subject",
          type: "text",
          maxLength: 100,
          default: "A gentle reminder about your Pax Romana dues",
          hint: "Sent before a student's login closes, only if they still owe dues. Timing is set on the Dues page.",
        },
        { key: "member-messages.reminder.heading", label: "Greeting", type: "text", maxLength: 80, default: "Hello {name}," },
        {
          key: "member-messages.reminder.body",
          label: "Message",
          type: "textarea",
          maxLength: 600,
          default:
            "As you near the end of your studies, your student portal access will close on {date}.\n\nOur records show GHS {amount} in unpaid dues. Please settle them before then so your membership closes in good standing. Thank you for supporting the society!",
          hint: PLACEHOLDERS,
        },
        { key: "member-messages.reminder.button", label: "Button", type: "text", maxLength: 40, optional: true, default: "Pay my dues" },
        {
          key: "member-messages.reminder.sms",
          label: "SMS",
          type: "textarea",
          maxLength: 320,
          default: "Pax Romana GCTU: Hi {name}, you have GHS {amount} in unpaid dues. Your portal access closes on {date}. Pay here: {link}",
          hint: "160 characters = 1 SMS. You can also use {link} (the payment page).",
        },
      ],
    },
    {
      id: "goodbye",
      label: "Goodbye (email & SMS)",
      anchor: "goodbye-email",
      view: "goodbye",
      fields: [
        { key: "member-messages.goodbye.subject", label: "Email subject", type: "text", maxLength: 100, default: "Thank you, {name}, from Pax Romana GCTU" },
        { key: "member-messages.goodbye.heading", label: "Greeting", type: "text", maxLength: 80, default: "Thank you, {name}" },
        {
          key: "member-messages.goodbye.body",
          label: "Message",
          type: "textarea",
          maxLength: 800,
          default:
            "Your years as a student member of Pax Romana GCTU have come to an end, and your portal login has now closed.\n\nThank you for every Mass, meeting and moment of fellowship you shared with us. You will always be part of this family. Stay in touch, visit when you can, and may God bless every step of your journey.",
          hint: "Sent the day a student's login closes. You can use {name} and {date}.",
        },
        { key: "member-messages.goodbye.button", label: "Button", type: "text", maxLength: 40, optional: true, default: "Visit our website" },
        {
          key: "member-messages.goodbye.sms",
          label: "SMS",
          type: "textarea",
          maxLength: 320,
          default: "Pax Romana GCTU: Thank you, {name}, for being part of our family. Your portal access has now ended. God bless you on your journey!",
          hint: "160 characters = 1 SMS.",
        },
      ],
    },
    {
      id: "portal",
      label: "Student portal notices",
      anchor: "portal-notices",
      view: "portal",
      fields: [
        {
          key: "member-messages.portal.verse",
          label: "Verse under the welcome",
          type: "text",
          maxLength: 160,
          optional: true,
          default: "Cast all your anxiety on him because he cares for you. — 1 Peter 5:7",
          hint: "Shown at the top of every student's dashboard. Leave empty for none.",
        },
        {
          key: "member-messages.portal.endingSoon",
          label: "Access ending soon",
          type: "text",
          maxLength: 160,
          default: "Your student portal access ends on {date}.",
          hint: "Shown on the student dashboard in the last 4 months.",
        },
        {
          key: "member-messages.portal.duesWarning",
          label: "Unpaid dues warning",
          type: "textarea",
          maxLength: 200,
          default: "You still have GHS {amount} in unpaid dues. Please settle them before then.",
        },
        { key: "member-messages.portal.addHeading", label: "Ask for enrollment date: heading", type: "text", maxLength: 60, default: "When did you start at GCTU?" },
        {
          key: "member-messages.portal.addBody",
          label: "Ask for enrollment date: text",
          type: "textarea",
          maxLength: 200,
          default: "Add the month you enrolled so we can keep your membership details up to date.",
          hint: "Shown to students who registered before enrollment dates were collected.",
        },
        {
          key: "member-messages.portal.announcementsBody",
          label: "Announcements page: intro",
          type: "textarea",
          maxLength: 200,
          default: "News, events and notices for our members, including the ones shared only with members.",
          hint: "Shown at the top of Announcements in the student portal.",
        },
        { key: "member-messages.portal.membersOnly", label: "Announcements page: members-only badge", type: "text", maxLength: 30, default: "Members only", hint: "On announcements shared only with students." },
        { key: "member-messages.portal.securityHeading", label: "Profile: security box heading", type: "text", maxLength: 60, default: "Keep your account safe" },
        {
          key: "member-messages.portal.securityBody",
          label: "Profile: security box text",
          type: "textarea",
          maxLength: 240,
          default: "Keep your phone number and email up to date so we can reach you about dues and announcements, and never share your password — not even with an executive.",
          hint: "Shown beside the student's profile, under their account details.",
        },
        {
          key: "member-messages.portal.closed",
          label: "Login closed message",
          type: "textarea",
          maxLength: 240,
          default: "Your student membership has ended, so this login is now closed. Thank you for being part of Pax Romana GCTU! If you think this is a mistake, please contact an exco member.",
          hint: "Shown on the login page when a former member tries to sign in.",
        },
      ],
    },
    {
      id: "receipt",
      label: "Payment receipt (PDF)",
      anchor: "receipt",
      view: "receipt",
      fields: [
        { key: "member-messages.receipt.heading", label: "Title", type: "text", maxLength: 40, default: "Official Receipt" },
        {
          key: "member-messages.receipt.thanks",
          label: "Thank-you message",
          type: "textarea",
          maxLength: 240,
          default: "Thank you for your faithful support of Pax Romana GCTU. May God bless you abundantly.",
        },
        { key: "member-messages.receipt.signatory", label: "Issued by", type: "text", maxLength: 80, default: "The Treasurer, Pax Romana GCTU" },
        {
          key: "member-messages.receipt.note",
          label: "Small print",
          type: "textarea",
          maxLength: 240,
          default: "This receipt was produced electronically and is valid without a signature. Please keep it for your records.",
          hint: "Members download receipts from their Payments page; admins from Finance.",
        },
      ],
    },
  ],
};

export default memberMessages;
