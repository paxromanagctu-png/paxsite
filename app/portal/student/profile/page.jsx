"use client";

import { useState, useEffect, useId } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import SecurityTip from "@/components/SecurityTip";

const ghs = (n) => `GHS ${Number(n || 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const longDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");
const monthYear = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : "");
function duesLine({ rate, balance, paidThrough }) {
  if (balance > 0) return `You owe ${ghs(balance)} in dues`;
  if (!rate) return "No dues to pay yet";
  if (balance < 0) return `Paid ahead${paidThrough ? ` to ${paidThrough}` : ""}`;
  return paidThrough ? `Dues paid to ${paidThrough}` : "Dues all paid";
}

const initialProfile = {
  fullName: "",
  studentId: "",
  program: "",
  level: "",
  email: "",
  phone: "",
  address: "",
};

export default function Page() {
  const { update: updateSession } = useSession();
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [editingInfo, setEditingInfo] = useState(false);
  const [editingContact, setEditingContact] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [infoError, setInfoError] = useState("");
  const [contactError, setContactError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/student/profile");
        if (!response.ok) throw new Error("Failed fetching profile");
        const data = await response.json();
        setProfile(data);
        setDraft(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const updateDraft = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const saveInfo = async () => {
    setSavingInfo(true);
    try {
      const response = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: draft.fullName,
          program: draft.program,
          level: draft.level,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Couldn't save. Please try again.");
      setProfile((prev) => ({ ...prev, fullName: draft.fullName, program: draft.program, level: draft.level }));
      setEditingInfo(false);
      setInfoError("");
      setSaved("info");
    } catch (error) {
      setInfoError(error.message);
    } finally {
      setSavingInfo(false);
    }
  };

  const saveContact = async () => {
    setSavingContact(true);
    try {
      const response = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: draft.email,
          phone: draft.phone,
          address: draft.address,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Couldn't save. Please try again.");
      setProfile((prev) => ({ ...prev, email: draft.email, phone: draft.phone, address: draft.address }));
      setEditingContact(false);
      setContactError("");
      setSaved("contact");
    } catch (error) {
      setContactError(error.message);
    } finally {
      setSavingContact(false);
    }
  };

  const cancelInfo = () => {
    setDraft((prev) => ({ ...prev, fullName: profile.fullName, program: profile.program, level: profile.level }));
    setEditingInfo(false);
    setInfoError("");
  };

  const cancelContact = () => {
    setDraft((prev) => ({ ...prev, email: profile.email, phone: profile.phone, address: profile.address }));
    setEditingContact(false);
    setContactError("");
  };

  const toggleShow = (field) => {
    setShowPwd((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setPwdError("");
    setPwdSuccess(false);

    if (!pwd.current || !pwd.next || !pwd.confirm) {
      setPwdError("Fill in all three fields.");
      return;
    }
    if (pwd.next.length < 8) {
      setPwdError("New password must be at least 8 characters.");
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setPwdError("New password and confirmation don't match.");
      return;
    }

    setSavingPwd(true);
    try {
      const response = await fetch("/api/student/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwd.current, newPassword: pwd.next }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message || "Failed updating password");
      }
      // Keep this device signed in; other devices are signed out.
      await updateSession?.({ passwordChanged: true });
      setPwd({ current: "", next: "", confirm: "" });
      setPwdSuccess(true);
      setProfile((prev) => ({ ...prev, passwordChangedAt: new Date().toISOString() }));
    } catch (error) {
      setPwdError(error.message || "Something went wrong. Try again.");
    } finally {
      setSavingPwd(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="font-body-md text-on-surface-variant">Loading profile...</p>
      </div>
    );
  }

  const initials = (profile.fullName || "Student")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex-1 min-w-0 md:ml-64 bg-background min-h-screen px-container-padding-mobile md:px-container-padding-desktop">
      <div className="max-w-[1100px] mx-auto py-stack-lg pb-20">
        <header className="mb-stack-md">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">Profile</h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Manage your personal details, contact information, and account security.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <div className="lg:col-span-8 flex flex-col gap-stack-md">
            {/* Personal information */}
            <section className="bg-surface-container-lowest rounded-xl p-6 soft-shadow border border-surface-variant">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">badge</span>
                  Personal Information
                </h3>
                {!editingInfo && (
                  <button
                    type="button"
                    onClick={() => setEditingInfo(true)}
                    className="flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary/80 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                    Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="p-fullname" className="block font-label-md text-label-md text-primary mb-2">Full Name</label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    id="p-fullname"
                    value={draft.fullName}
                    onChange={(e) => updateDraft("fullName", e.target.value)}
                    disabled={!editingInfo}
                    type="text"
                  />
                </div>

                <div>
                  <label htmlFor="p-studentid" className="flex items-center gap-1 font-label-md text-label-md text-primary mb-2">
                    Student ID
                    <span className="material-symbols-outlined text-[14px] text-on-surface-variant">lock</span>
                  </label>
                  <input
                    className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-surface-variant outline-none cursor-not-allowed"
                    id="p-studentid"
                    value={profile.studentId}
                    disabled
                    type="text"
                  />
                </div>

                <div>
                  <label htmlFor="p-program" className="block font-label-md text-label-md text-primary mb-2">Program</label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    id="p-program"
                    value={draft.program}
                    onChange={(e) => updateDraft("program", e.target.value)}
                    disabled={!editingInfo}
                    type="text"
                  />
                </div>

                <div>
                  <label htmlFor="p-level" className="block font-label-md text-label-md text-primary mb-2">Level / Year</label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    id="p-level"
                    value={draft.level}
                    onChange={(e) => updateDraft("level", e.target.value)}
                    disabled={!editingInfo}
                    type="text"
                  />
                </div>
              </div>

              {infoError && (
                <p className="mt-4 text-error font-body-sm text-body-sm" role="alert">
                  {infoError}
                </p>
              )}
              {saved === "info" && !editingInfo && (
                <p className="mt-4 text-primary font-body-sm text-body-sm" role="status">
                  Saved.
                </p>
              )}
              {editingInfo && (
                <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
                  <button
                    type="button"
                    onClick={cancelInfo}
                    className="px-5 py-2.5 rounded-full font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveInfo}
                    disabled={savingInfo}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                  >
                    {savingInfo ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </section>

            {/* Contact details */}
            <section className="bg-surface-container-lowest rounded-xl p-6 soft-shadow border border-surface-variant">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">contact_mail</span>
                  Contact Details
                </h3>
                {!editingContact && (
                  <button
                    type="button"
                    onClick={() => setEditingContact(true)}
                    className="flex items-center gap-1 font-label-md text-label-md text-primary hover:text-primary/80 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                    Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="p-email" className="block font-label-md text-label-md text-primary mb-2">Email Address</label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    id="p-email"
                    value={draft.email}
                    onChange={(e) => updateDraft("email", e.target.value)}
                    disabled={!editingContact}
                    type="email"
                  />
                </div>

                <div>
                  <label htmlFor="p-phone" className="block font-label-md text-label-md text-primary mb-2">Phone Number</label>
                  <div>
                    <input
                      className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                      id="p-phone"
                    value={draft.phone}
                      onChange={(e) => updateDraft("phone", e.target.value)}
                      disabled={!editingContact}
                      type="tel"
                      placeholder="024 000 0000"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="p-address" className="block font-label-md text-label-md text-primary mb-2">Home Address</label>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    id="p-address"
                    value={draft.address}
                    onChange={(e) => updateDraft("address", e.target.value)}
                    disabled={!editingContact}
                    type="text"
                  />
                </div>
              </div>

              {contactError && (
                <p className="mt-4 text-error font-body-sm text-body-sm" role="alert">
                  {contactError}
                </p>
              )}
              {saved === "contact" && !editingContact && (
                <p className="mt-4 text-primary font-body-sm text-body-sm" role="status">
                  Saved. If you changed your email, use the new one to sign in.
                </p>
              )}
              {editingContact && (
                <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
                  <button
                    type="button"
                    onClick={cancelContact}
                    className="px-5 py-2.5 rounded-full font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveContact}
                    disabled={savingContact}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                  >
                    {savingContact ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </section>

            {/* Change password */}
            <section className="bg-surface-container-lowest rounded-xl p-6 soft-shadow border border-surface-variant">
              <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2 mb-6">
                <span className="material-symbols-outlined text-secondary">lock</span>
                Change Password
              </h3>

              <form className="space-y-5" onSubmit={submitPassword}>
                <PasswordField
                  label="Current Password"
                  value={pwd.current}
                  onChange={(v) => setPwd((prev) => ({ ...prev, current: v }))}
                  show={showPwd.current}
                  onToggle={() => toggleShow("current")}
                />
                <PasswordField
                  label="New Password"
                  value={pwd.next}
                  onChange={(v) => setPwd((prev) => ({ ...prev, next: v }))}
                  show={showPwd.next}
                  onToggle={() => toggleShow("next")}
                />
                <PasswordField
                  label="Confirm New Password"
                  value={pwd.confirm}
                  onChange={(v) => setPwd((prev) => ({ ...prev, confirm: v }))}
                  show={showPwd.confirm}
                  onToggle={() => toggleShow("confirm")}
                />

                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Use at least 8 characters, and avoid your name or email. Other devices you are signed in on will be signed out.
                </p>

                {pwdError && (
                  <div className="flex items-start gap-2 bg-error-container/40 border border-error/30 rounded-lg p-3">
                    <span className="material-symbols-outlined text-error text-[18px] mt-0.5">error</span>
                    <p className="font-body-sm text-body-sm text-error">{pwdError}</p>
                  </div>
                )}

                {pwdSuccess && (
                  <div className="flex items-start gap-2 bg-secondary-container/40 border border-secondary/30 rounded-lg p-3">
                    <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5">check_circle</span>
                    <p className="font-body-sm text-body-sm text-primary">Your password has been updated.</p>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingPwd}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                  >
                    {savingPwd ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            </section>
          </div>

          {/* Right column: the student's account at a glance */}
          <div className="lg:col-span-4 flex flex-col gap-stack-md lg:sticky lg:top-6 self-start">
            <aside className="bg-surface-container-lowest rounded-xl soft-shadow border border-surface-variant overflow-hidden">
              <div className="p-6 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mb-4">
                  <span className="font-headline-lg text-[28px] text-primary">{initials || "?"}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-primary">{profile.fullName || "Your name"}</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {[profile.program || "Programme not set", profile.level && `Level ${profile.level.replace(/^level\s*/i, "")}`].filter(Boolean).join(" · ")}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary/10 text-secondary font-label-md text-[12px]">
                  <span className="material-symbols-outlined text-[16px]">verified</span> Active member
                </span>
              </div>
              <dl className="divide-y divide-surface-variant border-t border-surface-variant font-body-sm text-body-sm">
                {[
                  ["badge", "Student ID", profile.studentId || "Not given"],
                  ["mail", "Email", profile.email],
                  ["call", "Phone", profile.phone || "Not added yet"],
                  ["school", "Enrolled", monthYear(profile.enrolledAt) || "Not added yet"],
                  ["event_available", "Portal access until", longDate(profile.membershipEndsAt) || "—"],
                  ["calendar_month", "Member since", longDate(profile.memberSince) || "—"],
                ].map(([icon, label, value]) => (
                  <div key={label} className="px-6 py-3 flex items-center gap-3">
                    <span className="material-symbols-outlined text-[20px] text-on-surface-variant">{icon}</span>
                    <dt className="text-on-surface-variant">{label}</dt>
                    <dd className="ml-auto text-right text-on-surface font-semibold truncate min-w-0">{value}</dd>
                  </div>
                ))}
              </dl>
              {profile.dues && (
                <Link
                  href="/portal/student/payments"
                  className={`flex items-center gap-3 px-6 py-4 border-t border-surface-variant transition-colors ${
                    profile.dues.balance > 0 ? "bg-error/5 hover:bg-error/10" : "bg-secondary/5 hover:bg-secondary/10"
                  }`}
                >
                  <span className={`material-symbols-outlined ${profile.dues.balance > 0 ? "text-error" : "text-secondary"}`}>
                    {profile.dues.balance > 0 ? "warning" : "task_alt"}
                  </span>
                  <span className="flex-1 font-body-sm text-body-sm">
                    <span className="block font-semibold text-on-surface">{duesLine(profile.dues)}</span>
                    <span className="text-on-surface-variant">{profile.dues.balance > 0 ? "Pay your dues" : "See your payments"}</span>
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
                </Link>
              )}
            </aside>

            <SecurityTip heading={profile.text?.securityHeading} body={profile.text?.securityBody} passwordChangedAt={profile.passwordChangedAt} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PasswordField({ label, value, onChange, show, onToggle }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block font-label-md text-label-md text-primary mb-2">{label}</label>
      <div className="relative">
        <input
          className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 pr-12 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={show ? "text" : "password"}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors"
          aria-label={show ? "Hide password" : "Show password"}
        >
          <span className="material-symbols-outlined text-[20px]">{show ? "visibility_off" : "visibility"}</span>
        </button>
      </div>
    </div>
  );
}
