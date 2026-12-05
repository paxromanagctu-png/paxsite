// Email HTML templates. Client-safe (no mail transport here), so the admin
// previews render exactly the HTML that is sent.

export function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export const BRAND = {
  navy: "#031636",
  gold: "#e9c349",
  bodyText: "#44474e",
  muted: "#75777f",
  bg: "#f5f3ee",
  card: "#ffffff",
};

function logoUrl() {
  return "https://res.cloudinary.com/kt01xwkt/image/upload/w_192,h_192,c_fill/v1786153699/android-chrome-512x512_uqvisf.png";
}

/** `unsubscribe` ({ url, label }) adds an unsubscribe link under the footer (newsletter subscribers). */
export function emailShell({ preheader, bodyHtml, footer = "Liberation For Peace — Pax Romana GCTU", unsubscribe }) {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Pax Romana GCTU</title>
    </head>
    <body style="margin:0; padding:0; background:${BRAND.bg}; font-family: -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;">
      <!-- Preheader (hidden preview text in inbox list) -->
      <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
        ${escapeHtml(preheader)}
      </div>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.bg}; padding: 32px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px; background:${BRAND.card}; border-radius:16px; overflow:hidden; box-shadow:0 4px 20px rgba(26,43,76,0.08);">

              <!-- Header band -->
              <tr>
                <td align="center" style="background:${BRAND.navy}; padding:32px 24px;">
                  <img src="${logoUrl()}" width="56" height="56" alt="Pax Romana GCTU" style="display:block; border-radius:12px; margin-bottom:12px;" />
                  <div style="color:${BRAND.gold}; font-size:13px; font-weight:600; letter-spacing:0.08em; text-transform:uppercase;">
                    Pax Romana GCTU
                  </div>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:32px 32px 24px 32px;">
                  ${bodyHtml}
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td align="center" style="padding:20px 24px 28px 24px; border-top:1px solid #eae8e3;">
                  <p style="margin:0; color:${BRAND.muted}; font-size:12px; line-height:1.6;">
                    ${escapeHtml(footer).replace(/\n/g, "<br />")}
                  </p>${
                    unsubscribe?.url
                      ? `
                  <p style="margin:8px 0 0 0; font-size:12px;"><a href="${escapeHtml(unsubscribe.url)}" style="color:${BRAND.muted}; text-decoration:underline;">${escapeHtml(unsubscribe.label || "Unsubscribe")}</a></p>`
                      : ""
                  }
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;
}

/**
 * The email students and subscribers receive when an announcement is sent.
 * `text` is the editable wording from Content Management → Announcements → Email
 * (announcements.email.*); empty optional parts are left out.
 */
export function announcementEmail({ title, body, text, siteUrl = "", unsubscribe }) {
  const t = (k) => (text?.[`announcements.email.${k}`] || "").trim();
  const para = (s, style) => `<p style="margin:0 0 16px 0; ${style}">${escapeHtml(s).replace(/\n/g, "<br />")}</p>`;
  const link = `${siteUrl.replace(/\/$/, "")}/announcements`;

  const parts = [];
  if (t("intro")) parts.push(para(t("intro"), `color:${BRAND.muted}; font-size:13px; text-transform:uppercase; letter-spacing:0.06em;`));
  parts.push(`<h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:22px; line-height:1.3;">${escapeHtml(title)}</h2>`);
  parts.push(para(body, `color:${BRAND.bodyText}; font-size:15px; line-height:1.6;`));
  if (t("button")) {
    parts.push(`
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px 0;">
      <tr>
        <td style="border-radius:10px; background:${BRAND.navy};">
          <a href="${escapeHtml(link)}" style="display:inline-block; padding:12px 28px; color:#ffffff; font-size:15px; font-weight:600; text-decoration:none; border-radius:10px;">${escapeHtml(t("button"))}</a>
        </td>
      </tr>
    </table>`);
  }
  if (t("signoff")) parts.push(para(t("signoff"), `color:${BRAND.bodyText}; font-size:15px; line-height:1.6;`));
  if (t("note")) parts.push(para(t("note"), `color:${BRAND.muted}; font-size:12px; line-height:1.5; margin-top:24px;`));

  const textVersion = [t("intro"), title, body, t("button") && `${t("button")}: ${link}`, t("signoff"), t("note"), t("footer")].filter(Boolean).join("\n\n");

  return {
    subject: title,
    html: emailShell({ preheader: body.slice(0, 120), bodyHtml: parts.join("\n"), footer: t("footer") || undefined, unsubscribe }),
    text: unsubscribe?.url ? `${textVersion}\n\n${unsubscribe.label || "Unsubscribe"}: ${unsubscribe.url}` : textVersion,
  };
}

/** Fill {name}, {date}, {amount}, {link}... placeholders in editable message text. */
export function fillPlaceholders(text, vars) {
  return String(text || "").replace(/\{(name|email|date|amount|link|reference|minutes|subject|standing|month|balance|gift|inviter|days|change)\}/g, (m, k) => vars[k] ?? m);
}

/**
 * A personal message to one member (dues reminder, goodbye). `heading`, `body`
 * and `button` are already filled in; empty button = no button.
 */
export function memberEmail({ subject, heading, body, button, buttonUrl, footer, unsubscribe }) {
  const parts = [
    `<h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:22px; line-height:1.3;">${escapeHtml(heading)}</h2>`,
    `<p style="margin:0 0 20px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6;">${escapeHtml(body).replace(/\n/g, "<br />")}</p>`,
  ];
  if (button && buttonUrl) {
    parts.push(`
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 8px 0;">
      <tr>
        <td style="border-radius:10px; background:${BRAND.navy};">
          <a href="${escapeHtml(buttonUrl)}" style="display:inline-block; padding:12px 28px; color:#ffffff; font-size:15px; font-weight:600; text-decoration:none; border-radius:10px;">${escapeHtml(button)}</a>
        </td>
      </tr>
    </table>`);
  }
  return {
    subject,
    html: emailShell({ preheader: body.slice(0, 120), bodyHtml: parts.join("\n"), footer: footer || undefined, unsubscribe }),
    text: [
      heading,
      body,
      button && buttonUrl && `${button}: ${buttonUrl}`,
      footer,
      unsubscribe?.url && `${unsubscribe.label || "Unsubscribe"}: ${unsubscribe.url}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}

/** Build a member message from the editable text (member-messages.<kind>.*). */
export function memberMessage(kind, content, vars, siteUrl = "") {
  const t = (field) => fillPlaceholders(content[`member-messages.${kind}.${field}`], vars).trim();
  const base = siteUrl.replace(/\/$/, "");
  const buttonUrl = kind === "reminder" ? `${base}/portal/student/payments` : `${base}/`;
  return {
    email: memberEmail({
      subject: t("subject"),
      heading: t("heading"),
      body: t("body"),
      button: t("button"),
      buttonUrl,
    }),
    sms: t("sms"),
  };
}

// Where each automatic email's button goes (relative to the site).
export const EMAIL_BUTTON_PATHS = {
  approved: "/login",
  passwordChanged: "/forgot-password",
  twoFactorChanged: "/forgot-password",
  duesReceipt: "/portal/student/payments",
  newsletterWelcome: "/",
};

/**
 * One of the automatic emails (Content Management → Emails), from the editable text.
 * `content` holds the emails.* keys; `vars` fills the placeholders.
 * `buttonUrl` overrides the default button target (e.g. the password reset link).
 */
export function systemEmail(kind, content, vars, { siteUrl = "", buttonUrl, unsubscribe } = {}) {
  const t = (field) => fillPlaceholders(content[`emails.${kind}.${field}`], vars).trim();
  const base = siteUrl.replace(/\/$/, "");
  const url = buttonUrl || (EMAIL_BUTTON_PATHS[kind] ? `${base}${EMAIL_BUTTON_PATHS[kind]}` : "");
  return memberEmail({
    subject: t("subject"),
    heading: t("heading"),
    body: t("body"),
    button: t("button"),
    buttonUrl: url,
    footer: (content["emails.common.footer"] || "").trim(),
    unsubscribe: unsubscribe ? { url: unsubscribe, label: content["emails.common.unsubscribe"] } : undefined,
  });
}

/** The {standing} sentence(s) of a dues receipt, from the editable wording. */
export function duesStanding(content, { paidThroughLabel, balance, gift }) {
  const t = (field, vars) => fillPlaceholders(content[`emails.duesReceipt.${field}`], vars).trim();
  const parts = [balance > 0 ? t("owing", { balance: Number(balance).toFixed(2) }) : paidThroughLabel ? t("paidUp", { month: paidThroughLabel }) : ""];
  if (gift > 0) parts.push(t("gift", { gift: Number(gift).toFixed(2) }));
  return parts.filter(Boolean).join(" ");
}
