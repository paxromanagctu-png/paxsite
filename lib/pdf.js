// Server-only: a small PDF builder for reports and receipts (pdf-lib, no browser or
// native code needed). Uses the built-in Helvetica fonts, so text is passed through
// `pdfText` to replace characters those fonts can't draw.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export const A4 = [595.28, 841.89];
const MARGIN = 48;
export const COLORS = {
  navy: rgb(3 / 255, 22 / 255, 54 / 255),
  gold: rgb(115 / 255, 92 / 255, 0),
  text: rgb(0.11, 0.11, 0.13),
  muted: rgb(0.42, 0.43, 0.47),
  line: rgb(0.86, 0.86, 0.84),
  stripe: rgb(0.965, 0.96, 0.945),
  head: rgb(0.925, 0.92, 0.9),
  red: rgb(0.73, 0.1, 0.1),
  green: rgb(0.2, 0.45, 0.25),
};

// Characters Helvetica (WinAnsi) can draw beyond Latin-1.
const WIN_ANSI_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");
// Twi/Ga/Ewe letters common in Ghanaian names have no plain-Latin form to fall back to.
const REPLACE = { "Ɛ": "E", "ɛ": "e", "Ɔ": "O", "ɔ": "o", "Ŋ": "N", "ŋ": "n", "Ʋ": "V", "ʋ": "v", "Ƒ": "F", "ƒ": "f", "Ɖ": "D", "ɖ": "d", "−": "-", "₵": "GHS ", " ": " ", " ": " ", " ": " ", "✓": "v", "→": "->", "←": "<-" };

/** Text that the built-in PDF fonts can draw (accents kept where possible, others replaced). */
export function pdfText(value) {
  let out = "";
  for (const ch of String(value ?? "").replace(/\r\n?/g, "\n")) {
    if (REPLACE[ch] !== undefined) out += REPLACE[ch];
    else if (ch === "\n" || (ch >= " " && ch <= "~") || (ch >= "¡" && ch <= "ÿ") || WIN_ANSI_EXTRA.has(ch)) out += ch;
    else {
      const plain = ch.normalize("NFKD").replace(/[̀-ͯ]/g, "");
      out += plain && plain !== ch && [...plain].every((c) => c >= " " && c <= "~") ? plain : "?";
    }
  }
  return out;
}

export const money = (n) => `GHS ${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const pdfDate = (d, withTime = false) =>
  new Date(d).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
    timeZone: "Africa/Accra",
  });

let logoBytes;
async function logo() {
  logoBytes ||= await readFile(join(process.cwd(), "public/icons/android-chrome-192x192.png")).catch(() => null);
  return logoBytes;
}

/** Splits text into lines that fit `width` at `size`. */
export function wrap(font, text, size, width) {
  const lines = [];
  for (const para of pdfText(text).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) <= width) line = next;
      else {
        if (line) lines.push(line);
        // A single word longer than the line: break it up.
        let w = word;
        while (font.widthOfTextAtSize(w, size) > width && w.length > 1) {
          let i = w.length - 1;
          while (i > 1 && font.widthOfTextAtSize(w.slice(0, i), size) > width) i--;
          lines.push(w.slice(0, i));
          w = w.slice(i);
        }
        line = w;
      }
    }
    lines.push(line);
  }
  return lines;
}

/**
 * A multi-page report: letterhead on the first page, the title on the rest, and
 * "Page x of y" with who generated it at the foot of every page.
 */
export async function createReport({ title, subtitle = "", generatedBy = "", orgName = "Pax Romana GCTU", tagline = "Liberation For Peace" }) {
  const doc = await PDFDocument.create();
  doc.setTitle(pdfText(`${title} - ${orgName}`));
  doc.setAuthor(pdfText(orgName));
  doc.setCreator("Pax Romana GCTU website");
  doc.setCreationDate(new Date());
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const png = await logo();
  const image = png ? await doc.embedPng(png) : null;
  const [W, H] = A4;
  const inner = W - MARGIN * 2;

  let page;
  let y;

  function newPage() {
    page = doc.addPage(A4);
    y = H - MARGIN;
    if (doc.getPageCount() === 1) {
      if (image) page.drawImage(image, { x: MARGIN, y: y - 46, width: 46, height: 46 });
      const x = MARGIN + (image ? 58 : 0);
      page.drawText(pdfText(orgName), { x, y: y - 16, size: 15, font: bold, color: COLORS.navy });
      page.drawText(pdfText(tagline), { x, y: y - 31, size: 9, font, color: COLORS.gold });
      y -= 62;
      page.drawLine({ start: { x: MARGIN, y }, end: { x: W - MARGIN, y }, thickness: 1.5, color: COLORS.gold });
      y -= 26;
      for (const line of wrap(bold, title, 18, inner)) {
        page.drawText(line, { x: MARGIN, y, size: 18, font: bold, color: COLORS.navy });
        y -= 22;
      }
      if (subtitle) {
        for (const line of wrap(font, subtitle, 10, inner)) {
          page.drawText(line, { x: MARGIN, y, size: 10, font, color: COLORS.muted });
          y -= 14;
        }
      }
      y -= 10;
    } else {
      page.drawText(pdfText(`${orgName} · ${title}`), { x: MARGIN, y: y - 8, size: 9, font: bold, color: COLORS.muted });
      y -= 24;
    }
  }

  /** Starts a new page unless `height` more points fit. Returns true if it did. */
  function ensure(height) {
    if (y - height < MARGIN + 24) {
      newPage();
      return true;
    }
    return false;
  }

  newPage();

  const api = {
    doc,
    font,
    bold,
    get page() {
      return page;
    },
    heading(text) {
      ensure(40);
      y -= 8;
      page.drawText(pdfText(text), { x: MARGIN, y, size: 12.5, font: bold, color: COLORS.navy });
      y -= 16;
    },
    paragraph(text, { size = 9.5, color = COLORS.text, gap = 6 } = {}) {
      for (const line of wrap(font, text, size, inner)) {
        ensure(size + 4);
        page.drawText(line, { x: MARGIN, y, size, font, color });
        y -= size + 4;
      }
      y -= gap;
    },
    /** A row of headline figures: [[label, value, color?], ...] */
    stats(items) {
      const h = 50;
      ensure(h + 10);
      const gap = 10;
      const w = (inner - gap * (items.length - 1)) / items.length;
      items.forEach(([label, value, color], i) => {
        const x = MARGIN + i * (w + gap);
        page.drawRectangle({ x, y: y - h, width: w, height: h, color: COLORS.stripe, borderColor: COLORS.line, borderWidth: 0.75 });
        page.drawText(pdfText(label).toUpperCase(), { x: x + 10, y: y - 16, size: 7.5, font: bold, color: COLORS.muted });
        page.drawText(pdfText(value), { x: x + 10, y: y - 37, size: 14, font: bold, color: color || COLORS.navy });
      });
      y -= h + 14;
    },
    /** Label/value pairs in two columns: [[label, value], ...] */
    details(pairs) {
      for (const [label, value] of pairs) {
        const lines = wrap(font, value, 9.5, inner - 150);
        ensure(lines.length * 13 + 4);
        page.drawText(pdfText(label), { x: MARGIN, y, size: 9.5, font: bold, color: COLORS.muted });
        lines.forEach((l, i) => page.drawText(l, { x: MARGIN + 150, y: y - i * 13, size: 9.5, font, color: COLORS.text }));
        y -= lines.length * 13 + 4;
      }
      y -= 6;
    },
    /**
     * columns: [{ label, width (share of the line), align: "left"|"right" }]
     * rows: arrays of cell text; options.total: a bold last row; options.muted(rowIndex): grey it out
     */
    table(columns, rows, { total, muted, size = 8.5, empty = "Nothing to show." } = {}) {
      const totalShare = columns.reduce((n, c) => n + (c.width || 1), 0);
      const widths = columns.map((c) => ((c.width || 1) / totalShare) * inner);
      const pad = 4;
      const line = size + 3;

      const drawRow = (cells, { isHead = false, isTotal = false, stripe = false, grey = false } = {}) => {
        const f = isHead || isTotal ? bold : font;
        const wrapped = cells.map((c, i) => wrap(f, c ?? "", size, widths[i] - pad * 2));
        const h = Math.max(...wrapped.map((l) => l.length)) * line + pad * 2;
        if (!isHead && ensure(h)) drawRow(columns.map((c) => c.label), { isHead: true });
        if (isHead || stripe || isTotal) page.drawRectangle({ x: MARGIN, y: y - h, width: inner, height: h, color: isHead ? COLORS.head : stripe ? COLORS.stripe : COLORS.head });
        let x = MARGIN;
        wrapped.forEach((lines, i) => {
          lines.forEach((l, j) => {
            const tw = f.widthOfTextAtSize(l, size);
            const tx = columns[i].align === "right" ? x + widths[i] - pad - tw : x + pad;
            page.drawText(l, { x: tx, y: y - pad - size + 1 - j * line, size, font: f, color: grey ? COLORS.muted : isHead ? COLORS.navy : COLORS.text });
          });
          x += widths[i];
        });
        y -= h;
        if (isTotal) page.drawLine({ start: { x: MARGIN, y: y + h }, end: { x: MARGIN + inner, y: y + h }, thickness: 1, color: COLORS.navy });
      };

      ensure(line * 3 + pad * 4);
      drawRow(columns.map((c) => c.label), { isHead: true });
      if (rows.length === 0) {
        ensure(line + pad * 2);
        page.drawText(pdfText(empty), { x: MARGIN + pad, y: y - pad - size, size, font, color: COLORS.muted });
        y -= line + pad * 2;
      }
      rows.forEach((r, i) => drawRow(r, { stripe: i % 2 === 1, grey: muted?.(i) }));
      if (total) drawRow(total, { isTotal: true });
      y -= 14;
    },
    async finish() {
      const pages = doc.getPages();
      const stamp = `Generated ${pdfDate(new Date(), true)}${generatedBy ? ` by ${generatedBy}` : ""}`;
      pages.forEach((p, i) => {
        p.drawLine({ start: { x: MARGIN, y: MARGIN - 2 }, end: { x: W - MARGIN, y: MARGIN - 2 }, thickness: 0.5, color: COLORS.line });
        p.drawText(pdfText(stamp), { x: MARGIN, y: MARGIN - 14, size: 7.5, font, color: COLORS.muted });
        const label = `Page ${i + 1} of ${pages.length}`;
        p.drawText(label, { x: W - MARGIN - font.widthOfTextAtSize(label, 7.5), y: MARGIN - 14, size: 7.5, font, color: COLORS.muted });
      });
      return doc.save();
    },
  };
  return api;
}

/** A PDF download response. */
export function pdfResponse(bytes, filename, { inline = false } = {}) {
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename.replace(/[^\w.-]/g, "-")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
