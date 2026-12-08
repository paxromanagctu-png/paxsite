"use client";

// Editor field for one photo ("image") or an ordered set of photos ("images").
// Multi-photo fields: add, remove and reorder. Single-photo fields: change, and remove if optional.
// `autoImages`: photos the page shows automatically while the field is empty; editing them
// turns them into the field's own list.
import { useState } from "react";
import MediaPicker from "@/components/content/MediaPicker";
import { parseImageList, stringifyImageList, thumbnailUrl } from "@/lib/content/images";

function IconButton({ icon, label, onClick, disabled, tone = "dark" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`w-7 h-7 rounded-full flex items-center justify-center shadow disabled:opacity-30 disabled:cursor-not-allowed ${
        tone === "danger" ? "bg-error text-on-error hover:bg-error/90" : "bg-black/60 text-white hover:bg-black/80"
      }`}
    >
      <span className="material-symbols-outlined text-[16px]">{icon}</span>
    </button>
  );
}

export default function ImageField({ field, value, error, onChange, autoImages }) {
  const [open, setOpen] = useState(false);
  const multiple = field.type === "images";
  const own = multiple ? parseImageList(value) : value ? [value] : [];
  const max = multiple ? field.max || 6 : 1;
  const min = field.optional ? 0 : multiple ? field.min ?? 1 : 1;

  // While empty, show what the page displays automatically.
  const isAuto = multiple && own.length === 0 && autoImages?.length > 0;
  const list = isAuto ? autoImages.slice(0, max) : own;
  const room = max - list.length;
  const changed = !field.noReset && value !== field.default;

  function commit(next) {
    onChange(multiple ? stringifyImageList(next) : next[0] || "");
  }

  function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  }

  function remove(i) {
    commit(list.filter((_, k) => k !== i));
  }

  const canRemove = list.length > min;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-label-md text-label-md text-on-surface">
          {field.label}
          {field.optional && <span className="ml-1 text-on-surface-variant font-normal">(optional)</span>}
        </span>
        {changed && (
          <button type="button" onClick={() => onChange(field.default)} className="text-[12px] text-secondary hover:text-primary hover:underline shrink-0">
            {field.auto ? "Back to automatic" : "Use original"}
          </button>
        )}
      </div>

      <div className={`rounded-lg border p-2 ${error ? "border-error" : "border-outline-variant"} bg-surface-container-lowest`}>
        {isAuto && (
          <p className="flex items-center gap-1 text-[12px] text-on-surface-variant mb-2 px-1">
            <span className="material-symbols-outlined text-[16px] text-secondary">auto_awesome</span>
            Showing the newest gallery photos automatically. Add, remove or reorder to choose your own.
          </p>
        )}

        {multiple ? (
          <ul className="grid grid-cols-3 gap-2">
            {list.map((url, i) => (
              <li key={url} className="relative rounded-md overflow-hidden bg-surface-container aspect-square">
                <img loading="lazy" decoding="async" src={thumbnailUrl(url, 200)} alt={`Photo ${i + 1}`} className={`w-full h-full object-cover ${isAuto ? "opacity-80" : ""}`} />
                <span className="absolute top-1 left-1 min-w-5 h-5 px-1 rounded-full bg-primary/85 text-on-primary text-[11px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div className="absolute top-1 right-1">
                  <IconButton
                    icon="close"
                    tone="danger"
                    label={canRemove ? `Remove photo ${i + 1}` : `At least ${min} photo${min === 1 ? "" : "s"} needed`}
                    onClick={() => remove(i)}
                    disabled={!canRemove}
                  />
                </div>
                <div className="absolute bottom-1 inset-x-1 flex justify-between">
                  <IconButton icon="chevron_left" label={`Move photo ${i + 1} earlier`} onClick={() => move(i, -1)} disabled={i === 0} />
                  <IconButton icon="chevron_right" label={`Move photo ${i + 1} later`} onClick={() => move(i, 1)} disabled={i === list.length - 1} />
                </div>
              </li>
            ))}
            {room > 0 && (
              <li>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="w-full aspect-square rounded-md border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/60 flex flex-col items-center justify-center gap-1 text-[12px] font-label-md"
                >
                  <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
                  Add photo
                </button>
              </li>
            )}
          </ul>
        ) : list.length ? (
          <div className="relative rounded-md overflow-hidden bg-surface-container aspect-video">
            <img src={thumbnailUrl(list[0], 480)} alt={field.label} className="w-full h-full object-cover" />
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 text-[12px] font-label-md shadow"
              >
                <span className="material-symbols-outlined text-[16px]">photo_library</span>
                Change
              </button>
              {canRemove && (
                <button
                  type="button"
                  onClick={() => commit([])}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-error text-on-error hover:bg-error/90 text-[12px] font-label-md shadow"
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                  Remove
                </button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full aspect-video rounded-md border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 flex flex-col items-center justify-center gap-1 text-[13px] font-label-md"
          >
            <span className="material-symbols-outlined text-[28px]">add_photo_alternate</span>
            Choose photo
          </button>
        )}
      </div>

      <p className={`text-[12px] ${error ? "text-error" : "text-on-surface-variant"}`}>
        {error || [multiple ? `${list.length} of ${max} photos.` : "", field.hint || ""].filter(Boolean).join(" ")}
      </p>

      <MediaPicker
        open={open}
        multiple={multiple}
        max={multiple ? room : 1}
        selected={multiple ? [] : list}
        exclude={multiple ? list : []}
        title={multiple ? `Add to ${field.label.toLowerCase()}` : field.label}
        confirmLabel={multiple ? (n) => (n ? `Add ${n} photo${n === 1 ? "" : "s"}` : "Add photos") : undefined}
        onClose={() => setOpen(false)}
        onConfirm={(picked) => {
          commit(multiple ? [...list, ...picked] : picked);
          setOpen(false);
        }}
      />
    </div>
  );
}
