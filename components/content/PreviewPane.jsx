"use client";

// Live preview: loads /preview/<slug>?view=<view> in an iframe at a true device width,
// scaled down to fit, and streams draft text into it with postMessage.
// Pages with several screens (definition.views) get a screen switcher; scrollTo(anchor, view)
// switches screen first when needed, then scrolls once the new screen is ready.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

// Desktop shows the page at full size across all the room available (up to 1280px),
// so nothing needs sideways scrolling. Only below 1024px, where the site would
// switch to its tablet layout, is a 1024px desktop page scaled down to fit.
const DEVICES = {
  desktop: { width: 1280, minWidth: 1024, label: "Desktop", icon: "desktop_windows" },
  mobile: { width: 390, minWidth: 390, label: "Mobile", icon: "smartphone" },
};

const PreviewPane = forwardRef(function PreviewPane({ slug, values, views }, ref) {
  const frameRef = useRef(null);
  const boxRef = useRef(null);
  const [device, setDevice] = useState("desktop");
  const [view, setView] = useState("main");
  const [ready, setReady] = useState(false);
  const [boxWidth, setBoxWidth] = useState(0);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const pendingAnchor = useRef(undefined);
  const readyRef = useRef(false);
  readyRef.current = ready;
  const viewRef = useRef(view);
  viewRef.current = view;

  const post = (msg) => {
    frameRef.current?.contentWindow?.postMessage({ source: "pax-editor", ...msg }, window.location.origin);
  };

  function switchView(next) {
    if (next === viewRef.current) return;
    setReady(false);
    setView(next);
  }

  useImperativeHandle(
    ref,
    () => ({
      scrollTo(anchor, targetView = "main") {
        if (views && targetView !== viewRef.current) {
          pendingAnchor.current = anchor;
          switchView(targetView);
        } else if (readyRef.current) {
          post({ type: "scroll", anchor });
        } else {
          pendingAnchor.current = anchor;
        }
      },
    }),
    [views] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Wait for the page inside to announce itself before sending anything.
  useEffect(() => {
    function onMessage(event) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.source === "pax-preview" && event.data.type === "preview-ready") {
        setReady(true);
        post({ type: "content", values: valuesRef.current });
        if (pendingAnchor.current !== undefined) {
          const anchor = pendingAnchor.current;
          pendingAnchor.current = undefined;
          setTimeout(() => post({ type: "scroll", anchor }), 150);
        }
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (ready) post({ type: "content", values });
  }, [values, ready]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const d = DEVICES[device];
  // Until the box has been measured, draw nothing: rendering the iframe wide first
  // would stretch the column, and the box would then measure that stretched width.
  const width = Math.max(d.minWidth, Math.min(d.width, Math.floor(boxWidth)));
  const scale = boxWidth ? Math.min(1, boxWidth / width) : 0;
  const visibleHeight = 760; // pane height on screen; the page scrolls inside the iframe
  const src = `/preview/${slug}${view === "main" ? "" : `?view=${encodeURIComponent(view)}`}`;

  return (
    <div className="flex flex-col h-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-on-surface-variant text-body-sm">
          <span className={`w-2 h-2 rounded-full ${ready ? "bg-green-600" : "bg-outline animate-pulse"}`} />
          {ready ? "Live preview" : "Loading preview…"}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {views?.length > 1 && (
            <div role="group" aria-label="Preview screen" className="inline-flex rounded-full bg-surface-container p-1">
              {views.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={view === v.id}
                  onClick={() => switchView(v.id)}
                  className={`px-3 py-1 rounded-full text-[13px] ${
                    view === v.id ? "bg-surface-container-lowest text-primary shadow-sm font-semibold" : "text-on-surface-variant"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
          <div role="group" aria-label="Preview size" className="inline-flex rounded-full bg-surface-container p-1">
            {Object.entries(DEVICES).map(([key, d]) => (
              <button
                key={key}
                type="button"
                aria-pressed={device === key}
                onClick={() => {
                  if (key === device) return;
                  setDevice(key);
                  setReady(false);
                }}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-[13px] ${
                  device === key ? "bg-surface-container-lowest text-primary shadow-sm font-semibold" : "text-on-surface-variant"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{d.icon}</span>
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={boxRef} className="w-full min-w-0 overflow-hidden">
        <div
          className="mx-auto rounded-xl overflow-hidden border border-outline-variant bg-background shadow-[0px_4px_20px_rgba(26,43,76,0.08)]"
          style={{ width: width * scale, height: visibleHeight }}
        >
          {scale > 0 && (
          <iframe
            key={`${device}-${view}`}
            ref={frameRef}
            src={src}
            title={`Preview of the ${slug} page`}
            style={{ width, height: visibleHeight / scale, transform: `scale(${scale})`, transformOrigin: "top left", border: 0 }}
          />
          )}
        </div>
      </div>
    </div>
  );
});

export default PreviewPane;
