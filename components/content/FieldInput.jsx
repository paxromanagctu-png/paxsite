"use client";

// One editable text field: label, input, character counter, error and per-field reset.
export default function FieldInput({ field, value, error, onChange, onFocus }) {
  const id = `field-${field.key}`;
  const changed = !field.noReset && value !== field.default;
  const near = field.maxLength && value.length > field.maxLength * 0.9;
  const InputTag = field.type === "textarea" ? "textarea" : "input";

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-label-md text-label-md text-on-surface">
          {field.label}
          {field.optional && <span className="ml-1 text-on-surface-variant font-normal">(optional)</span>}
        </label>
        {changed && (
          <button
            type="button"
            onClick={() => onChange(field.default)}
            className="text-[12px] text-secondary hover:text-primary underline-offset-2 hover:underline shrink-0"
          >
            Use original
          </button>
        )}
      </div>
      <InputTag
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        rows={field.type === "textarea" ? Math.min(8, Math.max(3, Math.ceil((field.maxLength || 200) / 90))) : undefined}
        aria-invalid={Boolean(error)}
        {...(field.type === "url" ? { inputMode: "url", spellCheck: false, autoCapitalize: "off", placeholder: "https://…" } : {})}
        aria-describedby={`${id}-meta`}
        className={`w-full rounded-lg border bg-surface-container-lowest px-3 py-2 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary/30 ${
          error ? "border-error focus:border-error" : "border-outline-variant focus:border-primary"
        } ${field.type === "textarea" ? "resize-y" : ""}`}
      />
      <div id={`${id}-meta`} className="flex items-start justify-between gap-3 text-[12px]">
        <span className={error ? "text-error" : "text-on-surface-variant"}>{error || field.hint || ""}</span>
        {field.maxLength && (
          <span className={`shrink-0 tabular-nums ${value.length > field.maxLength ? "text-error font-semibold" : near ? "text-secondary" : "text-on-surface-variant"}`}>
            {value.length}/{field.maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
