// Server-only: a one-page receipt for a payment (dues, gift or donation), as a PDF.
// Text comes from Content Management → Member Messages → Payment receipt.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { COLORS, money, pdfDate, pdfText, wrap } from "@/lib/pdf";

const A5 = [419.53, 595.28];
const M = 36;

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${words(n % 100)}` : ""}`;
  for (const [size, name] of [
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ]) {
    if (n >= size) {
      const rest = n % size;
      return `${words(Math.floor(n / size))} ${name}${rest ? (rest < 100 ? " and " : ", ") + words(rest) : ""}`;
    }
  }
  return String(n);
}

/** 50.5 → "Fifty Ghana cedis and fifty pesewas only" */
export function amountInWords(amount) {
  const cedis = Math.floor(amount + 1e-9);
  const pesewas = Math.round((amount - cedis) * 100);
  const parts = [];
  if (cedis) parts.push(`${words(cedis)} Ghana cedi${cedis === 1 ? "" : "s"}`);
  if (pesewas) parts.push(`${words(pesewas)} pesewa${pesewas === 1 ? "" : "s"}`);
  const text = (parts.join(" and ") || "zero Ghana cedis") + " only";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const receiptNumber = (payment) => `PRG-${payment.createdAt.toISOString().slice(0, 10).replace(/-/g, "")}-${payment.id.slice(-6).toUpperCase()}`;

/** payment: { id, amount, paymentType, paystackReference, createdAt, donorName, isAnonymous, user?: { name, studentId } } */
export async function receiptPdf(payment, content) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const png = await readFile(join(process.cwd(), "public/icons/android-chrome-192x192.png")).catch(() => null);
  const image = png ? await doc.embedPng(png) : null;
  const t = (k) => content[`member-messages.receipt.${k}`] || "";
  const number = receiptNumber(payment);
  doc.setTitle(pdfText(`Receipt ${number} - Pax Romana GCTU`));
  doc.setAuthor("Pax Romana GCTU");
  doc.setCreator("Pax Romana GCTU website");

  const [W, H] = A5;
  const inner = W - M * 2;
  const page = doc.addPage(A5);
  let y = H - M;
  const text = (s, x, yy, size, f = font, color = COLORS.text) => page.drawText(pdfText(s), { x, y: yy, size, font: f, color });

  // Letterhead
  if (image) page.drawImage(image, { x: M, y: y - 40, width: 40, height: 40 });
  text("Pax Romana GCTU", M + 50, y - 16, 14, bold, COLORS.navy);
  text("Liberation For Peace", M + 50, y - 30, 8.5, font, COLORS.gold);
  y -= 52;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1.5, color: COLORS.gold });
  y -= 30;
  text(t("heading"), M, y, 19, bold, COLORS.navy);
  y -= 26;

  const manual = payment.paystackReference.startsWith("MANUAL-");
  const isGift = payment.paymentType === "DONATION";
  const payer = payment.user
    ? `${payment.user.name}${payment.user.studentId ? ` (${payment.user.studentId})` : ""}`
    : payment.isAnonymous
      ? "Anonymous donor"
      : payment.donorName || "Donor";
  const rows = [
    ["Receipt no.", number],
    ["Date", pdfDate(payment.createdAt, true)],
    ["Received from", payer],
    ["For", isGift ? (payment.paystackReference.endsWith("-GIFT") ? "Gift to the society (with dues)" : "Donation to the society") : "Monthly dues"],
    ["Paid by", manual ? "Cash / bank transfer" : "Online (Paystack)"],
    ...(manual ? [] : [["Reference", payment.paystackReference]]),
  ];
  for (const [k, v] of rows) {
    const lines = wrap(font, v, 10, inner - 100);
    text(k, M, y, 10, bold, COLORS.muted);
    lines.forEach((l, i) => text(l, M + 100, y - i * 13, 10));
    y -= lines.length * 13 + 5;
  }

  // Amount
  y -= 8;
  const amount = Number(payment.amount);
  const inWords = wrap(font, amountInWords(amount), 8.5, inner - 24);
  const boxH = 48 + inWords.length * 11;
  page.drawRectangle({ x: M, y: y - boxH, width: inner, height: boxH, color: COLORS.stripe, borderColor: COLORS.line, borderWidth: 0.75 });
  text("AMOUNT RECEIVED", M + 12, y - 15, 7.5, bold, COLORS.muted);
  text(money(amount), M + 12, y - 37, 20, bold, COLORS.navy);
  inWords.forEach((l, i) => text(l, M + 12, y - 51 - i * 11, 8.5, font, COLORS.muted));
  y -= boxH + 22;

  for (const l of wrap(font, t("thanks"), 10, inner)) {
    text(l, M, y, 10);
    y -= 14;
  }
  y -= 18;
  for (const l of wrap(bold, t("signatory"), 10, inner)) {
    text(l, M, y, 10, bold, COLORS.navy);
    y -= 14;
  }

  // Small print at the foot
  const note = wrap(font, t("note"), 7.5, inner);
  let fy = M + note.length * 10;
  page.drawLine({ start: { x: M, y: fy + 6 }, end: { x: W - M, y: fy + 6 }, thickness: 0.5, color: COLORS.line });
  for (const l of note) {
    text(l, M, fy - 4, 7.5, font, COLORS.muted);
    fy -= 10;
  }
  return { bytes: await doc.save(), number };
}
