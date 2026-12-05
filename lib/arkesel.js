import { estimateSmsSegments } from "@/lib/smsUtils";
export { estimateSmsSegments };

// Normalizes Ghanaian numbers to Arkesel's expected international format
// (233XXXXXXXXX, no leading + or 0) regardless of how the student typed it in.
function normalizeGhanaNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.startsWith("233")) return digits;
  if (digits.startsWith("0")) return `233${digits.slice(1)}`;
  return digits;
}

export async function sendBulkSms(rawRecipients, message) {
  const recipients = [...new Set(rawRecipients.map(normalizeGhanaNumber).filter(Boolean))];

  if (recipients.length === 0) {
    return { successCount: 0, failedNumbers: [], raw: null, error: "No valid recipients." };
  }

  const res = await fetch("https://sms.arkesel.com/api/v2/sms/send", {
    method: "POST",
    headers: {
      "api-key": process.env.ARKESEL_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: process.env.ARKESEL_SENDER_ID,
      message,
      recipients,
    }),
  });

  const data = await res.json();

  if (!res.ok || data.status !== "success") {
    return { successCount: 0, failedNumbers: recipients, raw: data, error: data.message || "Arkesel request failed." };
  }

  const invalidEntry = Array.isArray(data.data) ? data.data.find((entry) => entry["invalid numbers"]) : null;
  const failedNumbers = invalidEntry ? invalidEntry["invalid numbers"] : [];
  const successCount = recipients.length - failedNumbers.length;

  return { successCount, failedNumbers, raw: data };
}

// Response shape isn't fully documented publicly for v2 — logs the raw
// payload so the actual field name can be confirmed on first real use.
export async function getSmsBalance() {
  const res = await fetch("https://sms.arkesel.com/api/v2/clients/balance-details", {
    headers: { "api-key": process.env.ARKESEL_API_KEY },
    cache: "no-store",
  });

  const data = await res.json();

  if (!res.ok) {
    console.error("[arkesel] balance check failed:", data);
    return { balance: null, raw: data, error: true };
  }

  const balance = data?.data?.balance ?? data?.balance ?? null;
  return { balance: balance !== null ? Number(balance) : null, raw: data };
}
