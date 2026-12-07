// Checks a dues period sent from the Dues page: { name, amount, startsOn: "YYYY-MM", endsOn: "YYYY-MM" }.
// Shared by creating and editing a period. Returns { data, errors }.
import { monthStart, addMonths } from "@/lib/dues";

const month = (v) => (/^\d{4}-(0[1-9]|1[0-2])$/.test(v || "") ? new Date(`${v}-01T00:00:00Z`) : null);

/** Periods may not overlap. A period with no last month counts as only its first month here. */
export function overlapping(rates, startsOn, endsOn, exceptId = null) {
  return rates.find((r) => r.id !== exceptId && r.startsOn <= endsOn && (r.endsOn || r.startsOn) >= startsOn) || null;
}

export function readPeriod(body, { rates, existing = null, now = new Date() }) {
  const errors = {};
  const thisMonth = monthStart(now);
  const started = existing && existing.startsOn <= thisMonth;

  const name = String(body.name ?? existing?.name ?? "").trim().slice(0, 60);
  if (!name) errors.name = "Give the period a name, e.g. First semester 2026/27.";

  let amount = existing ? Number(existing.amount) : NaN;
  if (body.amount !== undefined) {
    const a = Math.round(Number(body.amount) * 100) / 100;
    if (started && a !== Number(existing.amount)) errors.amount = "This period has started, so its amount can't change. End it and add a new period instead.";
    else if (!Number.isFinite(a) || a <= 0 || a > 10000) errors.amount = "Enter the monthly dues in GHS.";
    else amount = a;
  }

  let startsOn = existing?.startsOn || null;
  if (body.startsOn !== undefined) {
    const s = month(body.startsOn);
    if (started && s?.getTime() !== existing.startsOn.getTime()) errors.startsOn = "This period has started, so its first month can't change.";
    else if (!s) errors.startsOn = "Choose the first month.";
    else if (s < addMonths(thisMonth, -12)) errors.startsOn = "Choose a month within the last year.";
    else if (s > addMonths(thisMonth, 24)) errors.startsOn = "Choose a month within the next two years.";
    else startsOn = s;
  }

  let endsOn = existing?.endsOn || null;
  if (body.endsOn !== undefined) {
    endsOn = month(body.endsOn);
    if (!endsOn) errors.endsOn = "Choose the last month (when you vacate).";
  }
  if (startsOn && endsOn && !errors.startsOn && !errors.endsOn) {
    if (endsOn < startsOn) errors.endsOn = "The last month must be on or after the first month.";
    else if (endsOn > addMonths(startsOn, 23)) errors.endsOn = "A period can be at most two years long.";
    else {
      const clash = overlapping(rates, startsOn, endsOn, existing?.id);
      if (clash) errors.startsOn = `This overlaps ${clash.name || "another period"}. Periods can't share months.`;
    }
  }
  return { data: { name, amount, startsOn, endsOn }, errors };
}
