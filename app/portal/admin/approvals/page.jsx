"use client";

import { useEffect, useState } from "react";

export default function Page() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState(null);
  const [cardErrors, setCardErrors] = useState({});

  async function fetchMembers() {
    try {
      const res = await fetch("/api/admin/approvals");

      if (!res.ok) {
        console.error("Failed loading approvals:", res.status);
        setMembers([]);
        return;
      }

      const data = await res.json();
      setMembers(data.pendingUsers || []);
    } catch (error) {
      console.error("Failed loading approvals:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMembers();
  }, []);

  async function handleAction(id, action) {
    setActioningId(id);
    setCardErrors((prev) => ({ ...prev, [id]: null }));

    try {
      const res = await fetch(`/api/admin/approvals/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      const data = await res.json();

      if (!data.emailSent) {
        // The approve/reject itself worked — only the email failed to send.
        setCardErrors((prev) => ({
          ...prev,
          [id]: `${action === "approve" ? "Approved" : "Rejected"}, but the email couldn't be sent. You may want to notify them manually.`,
        }));
        await fetchMembers();
        return;
      }

      await fetchMembers();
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

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      {/* Page Header */}
      <div className="mb-stack-lg flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-headline-lg font-headline-lg text-primary mb-2">
            Member Approvals
          </h2>

          <p className="text-body-md font-body-md text-on-surface-variant">
            Review and manage pending student registrations for the society.
          </p>
        </div>

        <div className="flex gap-3">
          <span className="px-4 py-1.5 rounded-full bg-secondary-fixed/20 text-secondary font-label-md inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            {members.length} Pending
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="md:hidden mb-stack-md flex gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>

          <input
            className="w-full bg-surface border-b-2 border-outline-variant py-3 pl-10 pr-4 rounded-t-lg"
            placeholder="Search pending members..."
          />
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {loading ? (
          <p>Loading approvals...</p>
        ) : members.length === 0 ? (
          <p className="text-on-surface-variant">No pending members.</p>
        ) : (
          members.map((member) => (
            <div
              key={member.id}
              className="bg-surface-container-lowest rounded-[16px] p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col border border-surface-container-highest"
            >
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary-fixed-dim/20 flex items-center justify-center text-primary font-headline-sm">
                  {member.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")}
                </div>

                <div>
                  <h3 className="text-headline-sm font-headline-sm text-primary">
                    {member.name}
                  </h3>

                  <p className="text-label-md text-on-surface-variant mt-1">
                    ID: {member.studentId || "Not provided"}
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 mb-6 flex-1">
                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    mail
                  </span>
                  {member.email}
                </div>

                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    calendar_today
                  </span>
                  Applied: {new Date(member.createdAt).toLocaleDateString()}
                </div>

                <div className="flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    school
                  </span>
                  Student Member
                </div>
              </div>

              {/* Error banner (retry stays available via the buttons below) */}
              {cardErrors[member.id] && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-error-container/40 border border-error/30">
                  <p className="font-body-sm text-body-sm text-error">
                    {cardErrors[member.id]}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => handleAction(member.id, "approve")}
                  disabled={actioningId === member.id}
                  className="flex-1 py-2.5 bg-secondary text-on-secondary rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50"
                >
                  {actioningId === member.id ? "Working..." : "Approve"}
                </button>

                <button
                  onClick={() => handleAction(member.id, "reject")}
                  disabled={actioningId === member.id}
                  className="flex-1 py-2.5 border-2 border-outline-variant text-primary rounded-lg hover:bg-surface-container transition-colors disabled:opacity-50"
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