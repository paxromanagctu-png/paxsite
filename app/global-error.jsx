"use client";

import "./globals.css";
import ErrorView from "@/components/content-views/ErrorView";
import systemPages from "@/lib/content/definitions/system-pages";

// Last resort, when the whole site layout fails: plain default text, no database.
export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body className="bg-background">
        <ErrorView content={defaults()} onRetry={reset} />
      </body>
    </html>
  );
}

function defaults() {
  return Object.fromEntries(systemPages.groups.flatMap((g) => g.fields).map((f) => [f.key, f.default]));
}
