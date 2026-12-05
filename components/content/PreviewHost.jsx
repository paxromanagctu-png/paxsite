"use client";

// Runs inside the editor's preview iframe (/preview/<slug>).
// Receives draft text from the editor by postMessage and re-renders the page view.
import { useEffect, useState } from "react";
import { getView } from "@/components/content-views";
import SiteChrome from "@/components/SiteChrome";
import { getDefinition } from "@/lib/content/definitions";

export default function PreviewHost({ slug, view = "main", initialContent, data, chrome, path }) {
  const [content, setContent] = useState(initialContent);
  const View = getView(slug, view);

  useEffect(() => {
    const origin = window.location.origin;

    function onMessage(event) {
      if (event.origin !== origin || event.source !== window.parent) return;
      const msg = event.data;
      if (!msg || msg.source !== "pax-editor") return;

      if (msg.type === "content" && msg.values && typeof msg.values === "object") {
        setContent((prev) => ({ ...prev, ...msg.values }));
      } else if (msg.type === "scroll") {
        const el = msg.anchor ? document.getElementById(msg.anchor) : null;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else if (msg.anchor === null) window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    // Links and forms do nothing inside the preview.
    function blockNavigation(event) {
      if (event.target.closest?.("a, button[type=submit], form")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }

    window.addEventListener("message", onMessage);
    document.addEventListener("click", blockNavigation, true);
    document.addEventListener("submit", blockNavigation, true);
    window.parent?.postMessage({ source: "pax-preview", type: "preview-ready", slug, view }, origin);

    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", blockNavigation, true);
      document.removeEventListener("submit", blockNavigation, true);
    };
  }, [slug, view]);

  if (!View) return null;
  const page = <View content={content} data={data} preview />;
  // Footer & Navbar draws its own; "bare" screens (e.g. an email) have none.
  const bare = getDefinition(slug)?.views?.find((v) => v.id === view)?.bare;
  if (slug === "footer-navbar" || bare) return page;
  return (
    <SiteChrome content={chrome} currentPath={path}>
      {page}
    </SiteChrome>
  );
}
