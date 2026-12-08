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

// The looks an announcement email can have. Chosen per announcement on the compose screen.
export const EMAIL_DESIGNS = {
  classic: { label: "Classic", hint: "Navy header with the logo and a white card. Suits most announcements." },
  spotlight: { label: "Spotlight", hint: "A large headline on a navy banner. Suits events, retreats and urgent news." },
  letter: { label: "Official letter", hint: "Letterhead with a serif font. Suits formal notices from the Executive Committee." },
  minimal: { label: "Simple note", hint: "Plain and personal, like an ordinary email. Suits short reminders." },
};

const CATEGORY_NAMES = { EVENT: "Event", RETREAT: "Retreat", MEETING: "Meeting", GENERAL: "Announcement" };
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif";
const lines = (s) => escapeHtml(s).replace(/\n/g, "<br />");

/** The outer document shared by the designs other than Classic. */
function emailDocument({ preheader, bg, body }) {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Pax Romana GCTU</title>
    </head>
    <body style="margin:0; padding:0; background:${bg}; font-family:${SANS};">
      <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${escapeHtml(preheader)}</div>
      ${body}
    </body>
  </html>
  `;
}

function emailButton(label, href, { bg = BRAND.navy, color = "#ffffff", radius = 10 } = {}) {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px 0;">
      <tr>
        <td style="border-radius:${radius}px; background:${bg};">
          <a href="${escapeHtml(href)}" style="display:inline-block; padding:12px 28px; color:${color}; font-size:15px; font-weight:600; text-decoration:none; border-radius:${radius}px;">${escapeHtml(label)}</a>
        </td>
      </tr>
    </table>`;
}

/** Two or more links under the message: one per line, "Label →". */
function linkList(p, color = BRAND.navy) {
  if (!p.links?.length) return "";
  const items = p.links
    .map((l) => `<p style="margin:0 0 8px 0; font-size:15px; line-height:1.5;"><a href="${escapeHtml(l.url)}" style="color:${color}; font-weight:600; text-decoration:underline;">${escapeHtml(l.label || l.url)}</a> &rarr;</p>`)
    .join("");
  return `<div style="margin:0 0 20px 0;">${items}</div>`;
}

function unsubscribeLink(unsubscribe, color = BRAND.muted) {
  return unsubscribe?.url
    ? `<p style="margin:8px 0 0 0; font-size:12px;"><a href="${escapeHtml(unsubscribe.url)}" style="color:${color}; text-decoration:underline;">${escapeHtml(unsubscribe.label || "Unsubscribe")}</a></p>`
    : "";
}

// Each design receives the same pieces: { intro, title, body, button, link, signoff, note, footer, label, date, unsubscribe }.
const DESIGNS = {
  classic(p) {
    const para = (s, style) => `<p style="margin:0 0 16px 0; ${style}">${lines(s)}</p>`;
    const parts = [];
    if (p.intro) parts.push(para(p.intro, `color:${BRAND.muted}; font-size:13px; text-transform:uppercase; letter-spacing:0.06em;`));
    parts.push(`<h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:22px; line-height:1.3;">${escapeHtml(p.title)}</h2>`);
    parts.push(para(p.body, `color:${BRAND.bodyText}; font-size:15px; line-height:1.6;`));
    parts.push(linkList(p));
    if (p.button) parts.push(emailButton(p.button, p.link));
    if (p.signoff) parts.push(para(p.signoff, `color:${BRAND.bodyText}; font-size:15px; line-height:1.6;`));
    if (p.note) parts.push(para(p.note, `color:${BRAND.muted}; font-size:12px; line-height:1.5; margin-top:24px;`));
    return emailShell({ preheader: p.preheader, bodyHtml: parts.join("\n"), footer: p.footer || undefined, unsubscribe: p.unsubscribe });
  },

  spotlight(p) {
    const pill = p.urgent
      ? `<span style="display:inline-block; padding:4px 12px; border-radius:999px; background:#ba1a1a; color:#ffffff; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase;">Urgent</span>`
      : `<span style="display:inline-block; padding:4px 12px; border-radius:999px; background:${BRAND.gold}; color:${BRAND.navy}; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase;">${escapeHtml(p.label)}</span>`;
    return emailDocument({
      preheader: p.preheader,
      bg: BRAND.bg,
      body: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.bg}; padding:32px 16px;">
        <tr><td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background:${BRAND.card}; border-radius:20px; overflow:hidden; box-shadow:0 4px 20px rgba(26,43,76,0.10);">
            <tr>
              <td style="background:${BRAND.navy}; padding:28px 32px 40px 32px;">
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:32px;"><tr>
                  <td style="padding-right:10px;"><img src="${logoUrl()}" width="32" height="32" alt="" style="display:block; border-radius:8px;" /></td>
                  <td style="color:${BRAND.gold}; font-size:12px; font-weight:600; letter-spacing:0.1em; text-transform:uppercase;">Pax Romana GCTU</td>
                </tr></table>
                ${pill}
                <h1 style="margin:16px 0 0 0; color:#ffffff; font-family:${SERIF}; font-size:30px; line-height:1.25; font-weight:700;">${escapeHtml(p.title)}</h1>
                ${p.intro ? `<p style="margin:12px 0 0 0; color:rgba(255,255,255,0.7); font-size:14px;">${escapeHtml(p.intro)}</p>` : ""}
              </td>
            </tr>
            <tr><td style="height:6px; background:${BRAND.gold}; font-size:0; line-height:0;">&nbsp;</td></tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 20px 0; color:${BRAND.bodyText}; font-size:16px; line-height:1.7;">${lines(p.body)}</p>
                ${linkList(p)}
                ${p.button ? emailButton(p.button, p.link, { bg: BRAND.gold, color: BRAND.navy, radius: 999 }) : ""}
                ${p.signoff ? `<p style="margin:0 0 16px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6;">${lines(p.signoff)}</p>` : ""}
                ${p.note ? `<p style="margin:24px 0 0 0; color:${BRAND.muted}; font-size:12px; line-height:1.5;">${lines(p.note)}</p>` : ""}
              </td>
            </tr>
            <tr>
              <td align="center" style="background:#f9f8f5; padding:20px 24px 24px 24px; border-top:1px solid #eae8e3;">
                <p style="margin:0; color:${BRAND.muted}; font-size:12px; line-height:1.6;">${lines(p.footer || "Liberation For Peace — Pax Romana GCTU")}</p>
                ${unsubscribeLink(p.unsubscribe)}
              </td>
            </tr>
          </table>
        </td></tr>
      </table>`,
    });
  },

  letter(p) {
    const serifP = (s, style = "") => `<p style="margin:0 0 18px 0; color:#2b2d33; font-family:${SERIF}; font-size:16px; line-height:1.7; ${style}">${lines(s)}</p>`;
    return emailDocument({
      preheader: p.preheader,
      bg: "#eceae4",
      body: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eceae4; padding:32px 12px;">
        <tr><td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background:#ffffff; border-radius:4px; border-top:4px solid ${BRAND.navy};">
            <tr>
              <td style="padding:36px 44px 0 44px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                  <td width="60" style="vertical-align:middle;"><img src="${logoUrl()}" width="48" height="48" alt="" style="display:block; border-radius:50%;" /></td>
                  <td style="vertical-align:middle;">
                    <div style="color:${BRAND.navy}; font-family:${SERIF}; font-size:22px; font-weight:700;">Pax Romana GCTU</div>
                    <div style="color:#735c00; font-size:12px; margin-top:2px;">International Movement of Catholic Students · Liberation For Peace</div>
                  </td>
                </tr></table>
                <div style="height:2px; background:${BRAND.gold}; margin:20px 0 24px 0; font-size:0; line-height:0;">&nbsp;</div>
                ${p.date ? `<p style="margin:0 0 20px 0; color:${BRAND.muted}; font-family:${SERIF}; font-size:14px;">${escapeHtml(p.date)}</p>` : ""}
                <p style="margin:0 0 20px 0; color:${BRAND.navy}; font-family:${SERIF}; font-size:16px; font-weight:700; text-transform:uppercase; text-decoration:underline; line-height:1.5;">${escapeHtml(p.title)}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 44px 28px 44px;">
                ${serifP(p.body)}
                ${linkList(p)}
                ${p.button ? `<p style="margin:0 0 18px 0; font-family:${SERIF}; font-size:16px;"><a href="${escapeHtml(p.link)}" style="color:${BRAND.navy}; font-weight:700;">${escapeHtml(p.button)} &rarr;</a></p>` : ""}
                ${p.signoff ? serifP(p.signoff, "margin-top:28px;") : ""}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 44px 28px 44px; border-top:1px solid #e3e1dc;">
                ${p.note ? `<p style="margin:0 0 6px 0; color:${BRAND.muted}; font-size:12px; line-height:1.5;">${lines(p.note)}</p>` : ""}
                <p style="margin:0; color:${BRAND.muted}; font-size:12px; line-height:1.5;">${lines(p.footer || "Liberation For Peace — Pax Romana GCTU")}</p>
                ${unsubscribeLink(p.unsubscribe)}
              </td>
            </tr>
          </table>
        </td></tr>
      </table>`,
    });
  },

  minimal(p) {
    const para = (s, style = "") => `<p style="margin:0 0 16px 0; color:#222222; font-size:15px; line-height:1.65; ${style}">${lines(s)}</p>`;
    return emailDocument({
      preheader: p.preheader,
      bg: "#ffffff",
      body: `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff; padding:24px 16px;">
        <tr><td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">
            <tr>
              <td style="padding:0 0 20px 0; border-bottom:1px solid #eeeeee;">
                <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                  <td style="padding-right:8px;"><img src="${logoUrl()}" width="24" height="24" alt="" style="display:block; border-radius:6px;" /></td>
                  <td style="color:${BRAND.navy}; font-size:14px; font-weight:700;">Pax Romana GCTU</td>
                </tr></table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 0 8px 0;">
                <h2 style="margin:0 0 16px 0; color:#111111; font-size:20px; line-height:1.35;">${escapeHtml(p.title)}</h2>
                ${para(p.body)}
                ${linkList(p)}
                ${p.button ? `<p style="margin:0 0 16px 0; font-size:15px; line-height:1.65;"><a href="${escapeHtml(p.link)}" style="color:${BRAND.navy};">${escapeHtml(p.button)}</a></p>` : ""}
                ${p.signoff ? para(p.signoff, "margin-top:24px;") : ""}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 0 0 0; border-top:1px solid #eeeeee;">
                ${p.note ? `<p style="margin:0 0 6px 0; color:#888888; font-size:12px; line-height:1.5;">${lines(p.note)}</p>` : ""}
                <p style="margin:0; color:#888888; font-size:12px; line-height:1.5;">${lines(p.footer || "Liberation For Peace — Pax Romana GCTU")}</p>
                ${unsubscribeLink(p.unsubscribe, "#888888")}
              </td>
            </tr>
          </table>
        </td></tr>
      </table>`,
    });
  },
};

/**
 * The email students and subscribers receive when an announcement is sent.
 * `text` is the editable wording from Content Management → Announcements → Email
 * (announcements.email.*); empty optional parts are left out. `design` is a key of EMAIL_DESIGNS.
 */
export function announcementEmail({ title, body, text, siteUrl = "", unsubscribe, design = "classic", category, isUrgent = false, date, links = [] }) {
  const t = (k) => (text?.[`announcements.email.${k}`] || "").trim();
  // The announcement's own links (a form, a flyer): one takes the button; two or more are
  // listed under the message and the button opens the announcements page.
  links = (links || []).filter((l) => l?.url);
  const ownLink = links.length === 1 ? links[0] : null;
  const link = ownLink?.url || `${siteUrl.replace(/\/$/, "")}/announcements`;
  const pieces = {
    preheader: body.slice(0, 120),
    intro: t("intro"),
    title,
    body,
    button: ownLink ? ownLink.label || "Open the link" : t("button"),
    link,
    links: links.length > 1 ? links : [],
    signoff: t("signoff"),
    note: t("note"),
    footer: t("footer"),
    label: CATEGORY_NAMES[category] || CATEGORY_NAMES.GENERAL,
    urgent: Boolean(isUrgent),
    date: new Date(date || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    unsubscribe,
  };
  const render = DESIGNS[design] || DESIGNS.classic;

  const linkText = links.length > 1 ? links.map((l) => `${l.label || "Link"}: ${l.url}`).join("\n") : "";
  const buttonText = (ownLink || t("button")) && `${ownLink ? ownLink.label || "Link" : t("button")}: ${link}`;
  const textVersion = [t("intro"), title, body, linkText, buttonText, t("signoff"), t("note"), t("footer")].filter(Boolean).join("\n\n");

  return {
    subject: title,
    html: render(pieces),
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
