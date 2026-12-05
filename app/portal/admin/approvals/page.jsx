"use client";

import { useCallback, useEffect, useState } from "react";

const POLL_INTERVAL_MS = 15000;

export default function Page() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actioningId, setActioningId] = useState(null);
  const [cardErrors, setCardErrors] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);
  const [query, setQuery] = useState("");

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
      setMembers(data.pendingUsers || []);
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

  async function handleAction(id, action) {
    setActioningId(id);
    setCardErrors((prev) => ({ ...prev, [id]: null }));

    try {
      const res = await fetch(`/api/admin/approvals/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      const data = await res.json();

      if (!data.emailSent) {
        setCardErrors((prev) => ({
          ...prev,
          [id]: `${action === "approve" ? "Approved" : "Rejected"}, but the email couldn't be sent. You may want to notify them manually.`,
        }));
        await fetchMembers(true);
        return;
      }

      await fetchMembers(true);
    } catch (error) {
      console.error("Approval action failed:", error);
      setCardErrors((prev) => ({
        ...prev,
        [id]: error.message || "Something went wrong. Please try again.",
      }));
    } finally {
      setActioningId(null);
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
            <div key={member.id} className="bg-surface-container-lowest rounded-xl p-6 soft-shadow flex flex-col border border-surface-variant">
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
                  disabled={actioningId === member.id}
                  className="flex-1 py-2.5 bg-primary text-on-primary rounded-full font-label-md text-label-md hover:bg-secondary/90 transition-colors disabled:opacity-50"
                >
                  {actioningId === member.id ? "Working..." : "Approve"}
                </button>

                <button
                  onClick={() => handleAction(member.id, "reject")}
                  disabled={actioningId === member.id}
                  className="flex-1 py-2.5 border border-outline-variant text-primary rounded-full font-label-md text-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
                >
                  {actioningId === member.id ? "Working..." : "Decline"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
