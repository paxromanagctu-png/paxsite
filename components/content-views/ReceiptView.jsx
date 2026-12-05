// Preview: the payment receipt members download as a PDF
// (Content Management → Member Messages → Payment receipt). The real PDF is drawn
// by lib/receiptPdf.js with the same text; this shows how it reads.
// Keys: c["member-messages.receipt.heading"], .thanks, .signatory, .note

const SAMPLE = [
  ["Receipt no.", "PRG-20261205-4F9K2A"],
  ["Date", "5 Dec 2026, 14:32"],
  ["Received from", "Ama Mensah (10921234)"],
  ["For", "Monthly dues"],
  ["Paid by", "Online (Paystack)"],
  ["Reference", "T123456789"],
];

export default function ReceiptView({ content: c }) {
  return (
    <div id="receipt" className="py-8 px-4 scroll-mt-24">
      <div className="max-w-[460px] mx-auto bg-white rounded-lg shadow-lg border border-surface-variant p-8 text-[13px] text-[#1c1c21]">
        <div className="flex items-center gap-3 pb-3 border-b-2 border-[#735c00]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/android-chrome-192x192.png" alt="" className="w-11 h-11" />
          <div>
            <p className="font-bold text-[16px] text-[#031636]">Pax Romana GCTU</p>
            <p className="text-[11px] text-[#735c00]">Liberation For Peace</p>
          </div>
        </div>
        <p className="mt-5 font-bold text-[20px] text-[#031636]">{c["member-messages.receipt.heading"]}</p>
        <dl className="mt-4 space-y-1.5">
          {SAMPLE.map(([k, v]) => (
            <div key={k} className="flex gap-4">
              <dt className="w-28 shrink-0 font-bold text-[#6b6d77]">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 rounded bg-[#f6f5f1] border border-[#dcdcd6] px-4 py-3">
          <p className="text-[10px] font-bold uppercase text-[#6b6d77]">Amount received</p>
          <p className="text-[22px] font-bold text-[#031636]">GHS 50.00</p>
          <p className="text-[11px] text-[#6b6d77]">Fifty Ghana cedis only</p>
        </div>
        <p className="mt-5 whitespace-pre-line">{c["member-messages.receipt.thanks"]}</p>
        <p className="mt-6 font-bold text-[#031636]">{c["member-messages.receipt.signatory"]}</p>
        <p className="mt-6 pt-3 border-t border-[#dcdcd6] text-[10px] text-[#6b6d77] whitespace-pre-line">{c["member-messages.receipt.note"]}</p>
      </div>
    </div>
  );
}
