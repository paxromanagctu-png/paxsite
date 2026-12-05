"use client";

import { useEffect, useState } from "react";
import ErrorView from "@/components/content-views/ErrorView";
import systemPages from "@/lib/content/definitions/system-pages";

// Shown when a page fails to render. The text is edited under Content → Not Found &
// Error Pages; the defaults show at once and the saved text replaces them if it loads.
export default function Error({ error, reset }) {
  const [content, setContent] = useState(() => defaults());

  useEffect(() => {
    console.error(error);
    fetch("/api/content/system-pages")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.content && setContent((c) => ({ ...c, ...data.content })))
      .catch(() => {});
  }, [error]);

  return <ErrorView content={content} onRetry={reset} />;
}

function defaults() {
  return Object.fromEntries(systemPages.groups.flatMap((g) => g.fields).map((f) => [f.key, f.default]));
}
