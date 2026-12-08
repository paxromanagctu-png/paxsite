// Server-only: warn the admins by email when the Arkesel SMS balance runs low.
import { prisma } from "@/lib/prisma";
import { getSmsBalance, LOW_SMS_CREDITS } from "@/lib/arkesel";
import { sendEmail } from "@/lib/email";
import { escapeHtml, emailShell } from "@/lib/emailTemplates";

export async function checkSmsBalance() {
  const { balance, mainBalance, error } = await getSmsBalance();
  const threshold = LOW_SMS_CREDITS();
  if (error || balance === null) return { checked: false, reason: "balance check failed" };
  if (balance >= threshold) return { checked: true, alerted: false, balance };

  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true, name: true } });
  await Promise.allSettled(
    admins.map((admin) => {
      const text = `Hi ${admin.name},\n\nThe Arkesel account has ${balance} SMS credit${balance === 1 ? "" : "s"} left${mainBalance !== null ? ` (account balance GHS ${mainBalance.toFixed(2)})` : ""}, below the alert level of ${threshold}. Each text to one person uses one credit (two for a long message).\n\nTop up soon so SMS announcements keep working.`;
      return sendEmail(admin.email, {
        subject: `Low SMS balance: ${balance} credit${balance === 1 ? "" : "s"} left`,
        text,
        html: emailShell({ preheader: "Top up the SMS balance soon.", bodyHtml: `<p style="white-space:pre-wrap;font-size:15px;line-height:1.6;color:#44474e;">${escapeHtml(text)}</p>` }),
      });
    })
  );
  return { checked: true, alerted: true, balance, notified: admins.length };
}
