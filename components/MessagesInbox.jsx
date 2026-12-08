"use client";

import { useState } from "react";
import { leave } from "@/lib/leave";

function when(iso) {
  return new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function MessagesInbox({ initial }) {
  const [messages, setMessages] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState("");

  const unread = messages.filter((m) => !m.read).length;
  const shown = filter === "unread" ? messages.filter((m) => !m.read) : messages;

  async function setRead(id, read) {
    setMessages((list) => list.map((m) => (m.id === id ? { ...m, read } : m)));
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (!res.ok) {
      setMessages((list) => list.map((m) => (m.id === id ? { ...m, read: !read } : m)));
      setError("Couldn't update that message. Please try again.");
    }
  }

  function toggle(m) {
    const opening = openId !== m.id;
    setOpenId(opening ? m.id : null);
    if (opening && !m.read) setRead(m.id, true);
  }

  async function remove(m) {
    if (!confirm(`Delete the message from ${m.name}? This can't be undone.`)) return;
    // Optimistic: gone at once; put back where it was if the server refuses.
    const index = messages.findIndex((x) => x.id === m.id);
    const gone = leave(m.id, () => setMessages((list) => list.filter((x) => x.id !== m.id)));
    const res = await fetch(`/api/admin/messages/${m.id}`, { method: "DELETE" }).catch(() => null);
    if (!res?.ok) {
      await gone;
      setMessages((list) => [...list.slice(0, index), m, ...list.slice(index)]);
      setError("Couldn't delete that message. Please try again.");
    }
  }

  return (
    <div className="space-y-stack-sm">
      <div className="flex items-center gap-2">
        {[
          ["all", `All (${messages.length})`],
          ["unread", `Unread (${unread})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-full font-label-md text-label-md transition-colors ${
              filter === key ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="text-error font-body-sm text-body-sm">{error}</p>}

      {shown.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-stack-lg text-center text-on-surface-variant">
          <span className="material-symbols-outlined text-4xl text-outline mb-2 block">mail</span>
          {filter === "unread" ? "You're all caught up." : "No messages yet. They'll appear here when someone uses the Contact page."}
        </div>
      ) : (
        <ul className="space-y-2">
          {shown.map((m) => {
            const open = openId === m.id;
            return (
              <li key={m.id} data-leave={m.id} className={`bg-surface-container-lowest border rounded-xl overflow-hidden ${m.read ? "border-surface-variant" : "border-secondary"}`}>
                <button type="button" onClick={() => toggle(m)} className="w-full text-left px-4 py-3 flex items-start gap-3">
                  <span className={`mt-2 w-2 h-2 rounded-full shrink-0 ${m.read ? "bg-transparent" : "bg-secondary"}`} aria-hidden />
                  <span className="flex-1 min-w-0">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className={`text-primary ${m.read ? "" : "font-semibold"}`}>{m.name}</span>
                      <span className="text-label-md font-label-md text-outline">{when(m.createdAt)}</span>
                    </span>
                    <span className="block text-on-surface font-body-md text-body-md truncate">{m.subject || "(no subject)"}</span>
                    {!open && <span className="block text-on-surface-variant font-body-sm text-body-sm truncate">{m.message}</span>}
                  </span>
                </button>
                {open && (
                  <div className="px-4 pb-4 pl-9 space-y-3">
                    <p className="text-body-sm font-body-sm text-on-surface-variant">{m.email}</p>
                    <p className="whitespace-pre-wrap font-body-md text-body-md text-on-surface">{m.message}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "Your message to Pax Romana GCTU"))}`}
                        className="inline-flex items-center gap-1 bg-primary text-on-primary px-4 py-2 rounded-full font-label-md text-label-md"
                      >
                        <span className="material-symbols-outlined text-[18px]">reply</span> Reply by email
                      </a>
                      <button type="button" onClick={() => setRead(m.id, false)} className="px-4 py-2 rounded-full border border-outline-variant text-on-surface-variant font-label-md text-label-md">
                        Mark unread
                      </button>
                      <button type="button" onClick={() => remove(m)} className="px-4 py-2 rounded-full text-error hover:bg-error-container font-label-md text-label-md">
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
