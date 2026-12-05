// Server-only: receipts for dues and gifts (Content Management → Emails).
import { sendSystemEmail } from "@/lib/email";
import { getPageContent } from "@/lib/content/getPageContent";
import { duesStanding } from "@/lib/emailTemplates";
import { monthLabel } from "@/lib/dues";

const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** `result` is what recordDuesPayment returned ({ gift, ledger }). */
export async function sendDuesReceipt(user, { amount, reference, gift = 0, ledger }) {
  const content = await getPageContent("emails");
  const standing = duesStanding(content, {
    paidThroughLabel: ledger?.paidThrough ? monthLabel(new Date(ledger.paidThrough)) : "",
    balance: ledger?.balance || 0,
    gift,
  });
  return sendSystemEmail("duesReceipt", user.email, { name: user.name, amount: Number(amount).toFixed(2), reference, date: today(), standing });
}

export function sendDonationReceipt(email, { name, amount, reference }) {
  return sendSystemEmail("donationReceipt", email, { name: name || "friend", amount: Number(amount).toFixed(2), reference, date: today() });
}
