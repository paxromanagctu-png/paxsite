"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { leave } from "@/lib/leave";

const POLL_INTERVAL_MS = 15000;

export default function Page() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cardErrors, setCardErrors] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [query, setQuery] = useState("");
  const [notices, setNotices] = useState([]); // results shown after a card has left the list
  // People being approved/rejected right now: hidden even if a background refresh
  // still lists them, so a card never pops back while its request is on the way.
  const inFlight = useRef(new Set());

  // silent=true skips the full-page loading state — used for background polling
  const fetchMembers = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/approvals", { cache: "no-store" });

      if (!res.ok) {
        console.error("Failed loading approvals:", res.status);
        if (!silent) setMembers([]);
        return;
      }

      const data = await res.json();
      setMembers((data.pendingUsers || []).filter((m) => !inFlight.current.has(m.id)));
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Failed loading approvals:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
    const interval = setInterval(() => fetchMembers(true), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchMembers]);

  // Optimistic: the card leaves the list at once; if the server refuses, it comes
  // back in the same place with the reason.
  async function handleAction(id, action) {
    const index = members.findIndex((m) => m.id === id);
    const member = members[index];
    if (!member) return;
    const done = action === "approve" ? "Approved" : "Rejected";
    inFlight.current.add(id);
    const gone = leave(id, () => setMembers((list) => list.filter((m) => m.id !== id)));
    setCardErrors((prev) => ({ ...prev, [id]: null }));

    try {
      const res = await fetch(`/api/admin/approvals/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      if (!data.emailSent) {
        setNotices((n) => [...n, { id, text: `${done} ${member.name}, but the email couldn't be sent. You may want to tell them yourself.` }]);
      }
    } catch (error) {
      console.error("Approval action failed:", error);
      await gone;
      setMembers((list) => (list.some((m) => m.id === id) ? list : [...list.slice(0, index), member, ...list.slice(index)]));
      setCardErrors((prev) => ({ ...prev, [id]: error.message || "Something went wrong. Please try again." }));
    } finally {
      inFlight.current.delete(id);
    }
  }

  function timeAgo() {
    if (!lastUpdated) return "";
    const seconds = Math.round((Date.now() - lastUpdated.getTime()) / 1000);
    if (seconds < 5) return "just now";
    if (seconds < 60) return `${seconds}s ago`;
    return `${Math.round(seconds / 60)}m ago`;
  }

  const q = query.trim().toLowerCase();
  const shown = q ? members.filter((m) => [m.name, m.email, m.studentId, m.phone].some((x) => x?.toLowerCase().includes(q))) : members;

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      {/* Page Header */}
      <div className="mb-stack-lg flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-1">Member Approvals</h2>

          <p className="text-body-md font-body-md text-on-surface-variant">Review and manage pending student registrations for the society.</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-body-sm text-on-surface-variant hidden sm:inline">{lastUpdated ? `Updated ${timeAgo()}` : ""}</span>

          <button
            onClick={() => fetchMembers(true)}
            disabled={refreshing}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-outline-variant text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50"
            title="Refresh now"
          >
            <span className={`material-symbols-outlined text-[20px] ${refreshing ? "animate-spin" : ""}`}>refresh</span>
          </button>

          <span className="px-4 py-1.5 rounded-full bg-secondary-fixed/20 text-secondary font-label-md inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            {members.length} Pending
          </span>
        </div>
      </div>

      {notices.length > 0 && (
        <ul className="mb-stack-md space-y-2 max-w-xl" aria-live="polite">
          {notices.map((n) => (
            <li key={n.id} className="flex items-start gap-2 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 font-body-sm text-body-sm text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-secondary">info</span>
              <span className="flex-1">{n.text}</span>
              <button onClick={() => setNotices((all) => all.filter((x) => x.id !== n.id))} className="text-on-surface-variant hover:text-primary" aria-label="Dismiss">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Search */}
      <div className="mb-stack-md flex gap-3 max-w-xl">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>

          <input
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg py-2.5 pl-10 pr-4 font-body-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/30"
            placeholder="Search by name, email or student ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search pending registrations"
          />
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {loading ? (
          <p className="text-on-surface-variant">Loading registrations…</p>
        ) : members.length === 0 ? (
          <p className="text-on-surface-variant">No pending members.</p>
        ) : shown.length === 0 ? (
          <p className="text-on-surface-variant">No registrations match “{query}”.</p>
        ) : (
          shown.map((member) => (
            <div key={member.id} data-leave={member.id} className="bg-surface-container-lowest rounded-xl p-6 soft-shadow flex flex-col border border-surface-variant">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary-fixed-dim/20 flex items-center justify-center text-primary font-headline-sm">
                  {member.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")}
                </div>

                <div>
                  <h3 className="text-headline-sm font-headline-sm text-primary">{member.name}</h3>

                  <p className="text-label-md text-on-surface-variant mt-1">ID: {member.studentId || "Not provided"}</p>
                </div>
              </div>

              <div className="space-y-2 mb-6 flex-1">
                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">mail</span>
                  {member.email}
                </div>

                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">calendar_today</span>
                  Applied: {new Date(member.createdAt).toLocaleDateString()}
                </div>

                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">school</span>
                  Enrolled:{" "}
                  {member.enrolledAt
                    ? new Date(member.enrolledAt).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
                    : "Not given"}
                </div>

                {member.phone && (
                  <div className="flex items-center gap-2 text-body-sm">
                    <span className="material-symbols-outlined text-outline text-[18px]">call</span>
                    {member.phone}
                  </div>
                )}

                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">school</span>
                  Student Member
                </div>
              </div>

              {cardErrors[member.id] && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-error-container/40 border border-error/30">
                  <p className="font-body-sm text-body-sm text-error">{cardErrors[member.id]}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => handleAction(member.id, "approve")}
                  className="flex-1 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:bg-secondary/90 transition-colors disabled:opacity-50"
                >
                  Approve
                </button>

                <button
                  onClick={() => handleAction(member.id, "reject")}
                  className="flex-1 py-2.5 border border-outline-variant text-primary rounded-full font-label-md text-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
                >
                  Decline
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
