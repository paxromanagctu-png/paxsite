// Server-only: warn the admins by email when the Arkesel SMS balance runs low.
import { prisma } from "@/lib/prisma";
import { getSmsBalance } from "@/lib/arkesel";
import { sendEmail } from "@/lib/email";
import { escapeHtml, emailShell } from "@/lib/emailTemplates";

export async function checkSmsBalance() {
  const { balance, error } = await getSmsBalance();
  const threshold = Number(process.env.ARKESEL_LOW_BALANCE_THRESHOLD || 20);
  if (error || balance === null) return { checked: false, reason: "balance check failed" };
  if (balance >= threshold) return { checked: true, alerted: false, balance };

  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true, name: true } });
  await Promise.allSettled(
    admins.map((admin) => {
      const text = `Hi ${admin.name},\n\nThe Arkesel SMS balance has dropped to GHS ${balance.toFixed(2)}, below the GHS ${threshold} alert level.\n\nTop up soon so SMS announcements and reminders keep working.`;
      return sendEmail(admin.email, {
        subject: `Low SMS balance: GHS ${balance.toFixed(2)} remaining`,
        text,
        html: emailShell({ preheader: "Top up the SMS balance soon.", bodyHtml: `<p style="white-space:pre-wrap;font-size:15px;line-height:1.6;color:#44474e;">${escapeHtml(text)}</p>` }),
      });
    })
  );
  return { checked: true, alerted: true, balance, notified: admins.length };
}
