"use client";

import { useEffect, useId, useRef, useState } from "react";

// A month-and-year field: type it as MM/YYYY (e.g. 09/2024) or pick it from the
// calendar. Works the same in every browser (the native type="month" has no
// picker in Firefox or Safari). `value` and `onChange` use "YYYY-MM", or "".
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_FORMAT = "MM/YYYY";

const toText = (v) => (/^\d{4}-\d{2}$/.test(v || "") ? `${v.slice(5)}/${v.slice(0, 4)}` : "");
const thisMonth = () => new Date().toISOString().slice(0, 7);

/** "09/2024" → "2024-09", or null if it isn't a real month. */
function parse(text) {
  const m = /^(\d{1,2})\s*[/.-]\s*(\d{4})$/.exec(text.trim());
  if (!m || +m[1] < 1 || +m[1] > 12) return null;
  return `${m[2]}-${m[1].padStart(2, "0")}`;
}

/** Adds the slash as they type: "0920" → "09/20". */
function autoSlash(raw, previous) {
  if (raw.length < previous.length) return raw; // deleting: leave it alone
  let t = raw.replace(/[^\d/]/g, "");
  if (/^\d{2}$/.test(t)) t += "/";
  if (/^\d{3,}$/.test(t)) t = `${t.slice(0, 2)}/${t.slice(2)}`;
  if (/^[1-9]\/$/.test(t)) t = `0${t}`;
  return t.slice(0, 7);
}

export default function MonthPicker({
  id,
  name,
  value,
  onChange,
  min = "2000-01",
  max = thisMonth(),
  required = false,
  ariaLabel,
  icon = false,
  className = "",
  inputClassName = "",
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const [text, setText] = useState(toText(value));
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => +(value || [min, thisMonth(), max].sort()[1]).slice(0, 4));
  const wrap = useRef(null);
  const inputRef = useRef(null);

  // Follow changes from outside (e.g. the form being cleared).
  useEffect(() => {
    if ((parse(text) || "") !== (value || "")) setText(toText(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const parsed = parse(text);
  const problem = !text
    ? required
      ? "Please enter the month and year."
      : ""
    : !parsed
      ? `Please write it as ${MONTH_FORMAT}, e.g. 09/2024.`
      : parsed > max
        ? "That month hasn't come yet."
        : parsed < min
          ? `Please choose ${toText(min)} or later.`
          : "";

  // Lets the browser's own form check stop the form being sent with a bad date.
  useEffect(() => {
    inputRef.current?.setCustomValidity(problem);
  }, [problem]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => wrap.current && !wrap.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function type(raw) {
    const t = autoSlash(raw, text);
    setText(t);
    const p = parse(t);
    onChange(p && p >= min && p <= max ? p : "");
    if (p) setYear(+p.slice(0, 4));
  }

  function pick(m) {
    const v = `${year}-${String(m + 1).padStart(2, "0")}`;
    setText(toText(v));
    setTouched(true);
    onChange(v);
    setOpen(false);
    inputRef.current?.focus();
  }

  const minYear = +min.slice(0, 4);
  const maxYear = +max.slice(0, 4);
  const showProblem = touched && problem && (text || required);

  return (
    <div ref={wrap} className={`relative ${className}`}>
      <div className="relative flex items-center">
        {icon && <span className="material-symbols-outlined absolute left-3 text-outline pointer-events-none">event</span>}
        <input
          ref={inputRef}
          id={fieldId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={`${MONTH_FORMAT} (e.g. 09/2024)`}
          aria-label={ariaLabel}
          aria-invalid={showProblem ? true : undefined}
          aria-describedby={`${fieldId}-format`}
          required={required}
          maxLength={7}
          value={text}
          onChange={(e) => type(e.target.value)}
          onBlur={() => setTouched(true)}
          className={`${inputClassName} pr-11 ${icon ? "pl-10" : ""}`}
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Choose from a calendar"
          aria-expanded={open}
          aria-haspopup="dialog"
          className="absolute right-1.5 w-8 h-8 rounded-full flex items-center justify-center text-primary hover:bg-primary/10"
        >
          <span className="material-symbols-outlined text-[20px]">calendar_month</span>
        </button>
      </div>
      <p id={`${fieldId}-format`} className={`mt-1 text-[12px] text-left ${showProblem ? "text-error" : "text-on-surface-variant"}`}>
        {showProblem ? problem : `Month and year, as ${MONTH_FORMAT} (e.g. 09/2024), or pick it from the calendar.`}
      </p>

      {open && (
        <div role="dialog" aria-label="Choose a month" className="absolute z-50 mt-1 left-0 w-72 bg-surface-container-lowest border border-surface-variant rounded-xl shadow-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => setYear((y) => y - 1)}
              disabled={year <= minYear}
              aria-label="Previous year"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container disabled:opacity-30"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <span className="font-label-md text-label-md text-primary" aria-live="polite">
              {year}
            </span>
            <button
              type="button"
              onClick={() => setYear((y) => y + 1)}
              disabled={year >= maxYear}
              aria-label="Next year"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container disabled:opacity-30"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS.map((m, i) => {
              const v = `${year}-${String(i + 1).padStart(2, "0")}`;
              const selected = v === value;
              const disabled = v < min || v > max;
              return (
                <button
                  key={m}
                  type="button"
                  disabled={disabled}
                  onClick={() => pick(i)}
                  aria-label={`${FULL[i]} ${year}`}
                  aria-pressed={selected}
                  className={`py-2 rounded-lg font-body-sm text-body-sm transition-colors ${
                    selected ? "bg-primary text-on-primary" : "hover:bg-primary/10 text-on-surface"
                  } disabled:opacity-30 disabled:hover:bg-transparent`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
