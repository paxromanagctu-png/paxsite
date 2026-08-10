import nodemailer from "nodemailer";

// Env vars can pick up invisible trailing newlines/spaces depending on how
// your host's dashboard stores them (common with copy/paste). A 535 5.7.8
// error means the SMTP server compared bytes and rejected them, so we strip
// whitespace defensively rather than trusting the raw env value.
const MAIL_HOST = process.env.MAIL_HOST?.trim();
const MAIL_PORT = Number(process.env.MAIL_PORT?.trim());
const MAIL_ENCRYPTION = process.env.MAIL_ENCRYPTION?.trim().toLowerCase();
const MAIL_USERNAME = process.env.MAIL_USERNAME?.trim();
// App Passwords are sometimes pasted with the spaces Google displays them
// with (e.g. "abcd efgh ijkl mnop") — strip all whitespace, not just ends.
const MAIL_PASSWORD = process.env.MAIL_PASSWORD?.replace(/\s+/g, "");

const transporter = nodemailer.createTransport({
  host: MAIL_HOST,
  port: MAIL_PORT,
  secure: MAIL_ENCRYPTION === "ssl", // true for port 465
  auth: {
    user: MAIL_USERNAME,
    pass: MAIL_PASSWORD,
  },
});

// Fails fast with a clear log line at startup instead of a silent 535 on
// the first send. Never logs the password itself.
transporter
  .verify()
  .then(() => {
    console.log(`[mail] SMTP connection verified for ${MAIL_USERNAME} @ ${MAIL_HOST}:${MAIL_PORT}`);
  })
  .catch((err) => {
    console.error(
      `[mail] SMTP verify failed for user "${MAIL_USERNAME}" @ ${MAIL_HOST}:${MAIL_PORT} — ${err.message}`
    );
  });

function fromField() {
  return `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM_ADDRESS}>`;
}

const BRAND = {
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

function emailShell({ preheader, bodyHtml }) {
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
        ${preheader}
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
                    Liberation For Peace — Pax Romana GCTU
                  </p>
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

export async function sendApprovalEmail(to, name) {
  const loginUrl = `${process.env.NEXTAUTH_URL}/login`;

  const bodyHtml = `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 16px auto;">
      <tr>
        <td width="48" height="48" align="center" valign="middle" style="background:#e8f5e9; border-radius:50%; font-size:22px; color:#2e7d32; font-family: Arial, sans-serif;">
          &#10003;
        </td>
      </tr>
    </table>
    <h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:22px; text-align:center;">
      Welcome, ${name}!
    </h2>
    <p style="margin:0 0 16px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6; text-align:center;">
      Your Pax Romana GCTU student portal account has been approved by an exco member.
    </p>
    <p style="margin:0 0 24px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6; text-align:center;">
      You can now log in and view your dues status.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
      <tr>
        <td style="border-radius:10px; background:${BRAND.navy};">
          <a href="${loginUrl}"
             style="display:inline-block; padding:14px 32px; color:#ffffff; font-size:15px; font-weight:600; text-decoration:none; border-radius:10px;">
            Log In
          </a>
        </td>
      </tr>
    </table>
  `;

  await transporter.sendMail({
    from: fromField(),
    to,
    subject: "Your Pax Romana GCTU account has been approved",
    html: emailShell({
      preheader: `Welcome, ${name} — your Pax Romana GCTU account is approved.`,
      bodyHtml,
    }),
    text: `Welcome, ${name}!\n\nYour Pax Romana GCTU student portal account has been approved. Log in here: ${loginUrl}\n\nLiberation For Peace — Pax Romana GCTU`,
  });
}

export async function sendRejectionEmail(to, name) {
  const bodyHtml = `
    <h2 style="margin:0 0 12px 0; color:${BRAND.navy}; font-size:22px; text-align:center;">
      Hi ${name},
    </h2>
    <p style="margin:0 0 16px 0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6; text-align:center;">
      We weren't able to approve your Pax Romana GCTU student portal registration with the details provided.
    </p>
    <p style="margin:0; color:${BRAND.bodyText}; font-size:15px; line-height:1.6; text-align:center;">
      If you believe this is a mistake, please reach out to an exco member directly, or try registering again with your correct student details.
    </p>
  `;

  await transporter.sendMail({
    from: fromField(),
    to,
    subject: "Your Pax Romana GCTU registration",
    html: emailShell({
      preheader: `An update on your Pax Romana GCTU registration.`,
      bodyHtml,
    }),
    text: `Hi ${name},\n\nWe weren't able to approve your Pax Romana GCTU student portal registration with the details provided. If you believe this is a mistake, please reach out to an exco member directly, or try registering again with your correct student details.\n\nLiberation For Peace — Pax Romana GCTU`,
  });
}