"use client";

// Modal editor for one record: the form on the left, a live preview of how it
// will look on the public site on the right (stacked on phones).
import { useEffect, useRef } from "react";

export default function RecordDialog({ open, title, onClose, dirty, error, preview, previewNote, actions, children }) {
  const ref = useRef(null);

  function close() {
    if (dirty && !confirm("Discard your changes?")) return;
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;
  return (
    <div className="dialog-backdrop fixed inset-0 z-[60] bg-black/40 flex items-stretch md:items-center justify-center md:p-6" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-surface w-full max-w-6xl md:rounded-2xl shadow-xl flex flex-col max-h-full md:max-h-[92vh] outline-none"
      >
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-surface-variant">
          <h3 className="font-headline-sm text-headline-sm text-primary">{title}</h3>
          <button type="button" onClick={close} className="w-10 h-10 rounded-full hover:bg-surface-container flex items-center justify-center" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)]">
          <div className="p-5 space-y-5 lg:border-r border-surface-variant">{children}</div>
          <div className="bg-background p-5 min-w-0 overflow-x-hidden">
            <p className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant mb-1">Preview</p>
            {previewNote && <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">{previewNote}</p>}
            {preview}
          </div>
        </div>

        <footer className="px-5 py-4 border-t border-surface-variant flex flex-wrap items-center justify-end gap-3">
          {error && <p className="text-error font-body-sm text-body-sm mr-auto" role="alert">{error}</p>}
          <button type="button" onClick={close} className="px-5 py-2.5 rounded-full border border-outline-variant text-on-surface-variant font-label-md text-label-md">
            Cancel
          </button>
          {actions}
        </footer>
      </div>
    </div>
  );
}
