// Every kind of entry the activity (audit) log records, grouped by area.
// Safe to import from client components: plain data.

export const AUDIT_AREAS = {
  members: { label: "Members", icon: "group" },
  money: { label: "Dues & gifts", icon: "payments" },
  content: { label: "Website content", icon: "edit_document" },
  messages: { label: "Announcements & messages", icon: "campaign" },
  security: { label: "Sign-ins & security", icon: "shield_lock" },
  system: { label: "Automatic", icon: "schedule" },
};

// tone: good | bad | warn | (neutral)
export const AUDIT_ACTIONS = {
  // Members
  STUDENT_REGISTERED: { area: "members", label: "Registered", icon: "person_add" },
  APPROVED_USER: { area: "members", label: "Approved a member", icon: "check_circle", tone: "good" },
  REJECTED_USER: { area: "members", label: "Rejected a registration", icon: "cancel", tone: "bad" },
  UPDATED_MEMBERSHIP: { area: "members", label: "Changed a membership", icon: "badge" },
  UPDATED_PROFILE: { area: "members", label: "Updated their profile", icon: "manage_accounts" },
  EMAIL_VERIFIED: { area: "members", label: "Verified their email", icon: "mark_email_read", tone: "good" },

  // Dues & gifts
  UPDATED_DUES: { area: "money", label: "Dues", icon: "account_balance_wallet" },
  PAYMENT_RECEIVED: { area: "money", label: "Payment received", icon: "payments", tone: "good" },
  PAYMENT_FAILED: { area: "money", label: "Payment problem", icon: "credit_card_off", tone: "bad" },
  UPDATED_PATRONS: { area: "money", label: "Donations", icon: "volunteer_activism" },
  FINANCE_RECORDED: { area: "money", label: "Recorded money", icon: "receipt_long" },
  FINANCE_VOIDED: { area: "money", label: "Voided a record", icon: "block", tone: "warn" },

  // Website content
  UPDATED_PAGE_TEXT: { area: "content", label: "Edited page text", icon: "edit_note" },
  UPDATED_EXECUTIVES: { area: "content", label: "Executives", icon: "groups" },
  UPDATED_PEOPLE: { area: "content", label: "People", icon: "diversity_3" },
  UPDATED_HISTORY: { area: "content", label: "History", icon: "auto_stories" },
  HISTORY_SUBMITTED: { area: "content", label: "Shared a story", icon: "history_edu" },
  UPDATED_GALLERY: { area: "content", label: "Gallery", icon: "photo_library" },
  UPDATED_MEDIA: { area: "content", label: "Images", icon: "image" },

  // Announcements & messages
  UPDATED_ANNOUNCEMENTS: { area: "messages", label: "Announcements", icon: "campaign" },
  SENT_ANNOUNCEMENT: { area: "messages", label: "Sent an announcement", icon: "send", tone: "good" },
  SCHEDULED_ANNOUNCEMENT: { area: "messages", label: "Scheduled an announcement", icon: "schedule_send" },
  CANCELLED_SCHEDULE: { area: "messages", label: "Cancelled a scheduled send", icon: "cancel_schedule_send" },
  SCHEDULED_SEND_FAILED: { area: "messages", label: "A scheduled send failed", icon: "error", tone: "bad" },
  UPDATED_MESSAGE: { area: "messages", label: "Contact messages", icon: "mail" },
  DELETED_MESSAGE: { area: "messages", label: "Deleted a message", icon: "delete" },
  NEWSLETTER_ADDED: { area: "messages", label: "Added a newsletter subscriber", icon: "person_add" },
  NEWSLETTER_REMOVED: { area: "messages", label: "Removed a newsletter subscriber", icon: "person_remove" },

  // Sign-ins & security
  SIGNED_IN: { area: "security", label: "Admin signed in", icon: "login" },
  SIGN_IN_FAILED: { area: "security", label: "Failed sign-in", icon: "gpp_maybe", tone: "warn" },
  SIGN_IN_LOCKED: { area: "security", label: "Sign-ins paused", icon: "lock_clock", tone: "bad" },
  PASSWORD_CHANGED: { area: "security", label: "Changed password", icon: "key" },
  PASSWORD_RESET: { area: "security", label: "Reset password", icon: "lock_reset" },
  TWO_FACTOR_ON: { area: "security", label: "Turned on two-step sign-in", icon: "verified_user", tone: "good" },
  TWO_FACTOR_OFF: { area: "security", label: "Turned off two-step sign-in", icon: "gpp_bad", tone: "warn" },
  TWO_FACTOR_RESET: { area: "security", label: "Reset someone's two-step sign-in", icon: "lock_reset", tone: "warn" },
  RECOVERY_CODES_NEW: { area: "security", label: "Made new recovery codes", icon: "password" },
  RECOVERY_CODE_USED: { area: "security", label: "Signed in with a recovery code", icon: "key", tone: "warn" },
  PASSKEY_ADDED: { area: "security", label: "Added a passkey", icon: "passkey", tone: "good" },
  PASSKEY_REMOVED: { area: "security", label: "Removed a passkey", icon: "passkey" },
  ADMIN_INVITED: { area: "security", label: "Invited an admin", icon: "person_add" },
  ADMIN_INVITE_CANCELLED: { area: "security", label: "Cancelled an admin invitation", icon: "cancel" },
  ADMIN_INVITE_ACCEPTED: { area: "security", label: "Joined as admin", icon: "admin_panel_settings", tone: "good" },
  ADMIN_REMOVED: { area: "security", label: "Removed admin access", icon: "person_remove", tone: "warn" },

  // Automatic (no person did it)
  MEMBERSHIP_CLOSED: { area: "system", label: "Membership ended", icon: "school" },
  DUES_REMINDER_SENT: { area: "system", label: "Dues reminder sent", icon: "notifications" },
  LOG_PRUNED: { area: "system", label: "Old entries removed", icon: "auto_delete" },
};

export function auditAction(action) {
  return AUDIT_ACTIONS[action] || { area: "system", label: action.replace(/_/g, " ").toLowerCase(), icon: "history" };
}

export function actionsInArea(area) {
  return Object.keys(AUDIT_ACTIONS).filter((a) => AUDIT_ACTIONS[a].area === area);
}

export const TONE_CLASSES = {
  good: "bg-secondary/10 text-secondary",
  bad: "bg-error/10 text-error",
  warn: "bg-tertiary-fixed/40 text-on-tertiary-fixed-variant",
  neutral: "bg-primary/10 text-primary",
};

/** Who did it: their name, "Automatic" for the daily jobs and sign-in limits, or "Removed account" if the person's account was later deleted. */
export function actorName(action, actor) {
  if (actor?.name) return actor.name;
  return auditAction(action).area === "system" || action === "SIGN_IN_LOCKED" ? "Automatic" : "Removed account";
}
