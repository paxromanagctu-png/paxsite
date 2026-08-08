"use client";

import { useState, useEffect } from "react";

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
      if (!response.ok) throw new Error("Failed saving profile");
      setProfile((prev) => ({ ...prev, fullName: draft.fullName, program: draft.program, level: draft.level }));
      setEditingInfo(false);
    } catch (error) {
      console.error(error);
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
      if (!response.ok) throw new Error("Failed saving contact details");
      setProfile((prev) => ({ ...prev, email: draft.email, phone: draft.phone, address: draft.address }));
      setEditingContact(false);
    } catch (error) {
      console.error(error);
    } finally {
      setSavingContact(false);
    }
  };

  const cancelInfo = () => {
    setDraft((prev) => ({ ...prev, fullName: profile.fullName, program: profile.program, level: profile.level }));
    setEditingInfo(false);
  };

  const cancelContact = () => {
    setDraft((prev) => ({ ...prev, email: profile.email, phone: profile.phone, address: profile.address }));
    setEditingContact(false);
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
      setPwd({ current: "", next: "", confirm: "" });
      setPwdSuccess(true);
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
    <div className="flex-1 md:ml-64 p-container-padding-mobile md:p-container-padding-desktop max-w-[1200px] mx-auto w-full pb-20">
      <header className="mb-stack-lg">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary mb-2">
          Profile
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
          Manage your personal details, contact information, and account security.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-8 flex flex-col gap-stack-md">
          {/* Personal information */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-headline-md text-headline-md text-primary flex items-center gap-2">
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
                <label className="block font-label-md text-label-md text-primary mb-2">Full Name</label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                  value={draft.fullName}
                  onChange={(e) => updateDraft("fullName", e.target.value)}
                  disabled={!editingInfo}
                  type="text"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 font-label-md text-label-md text-primary mb-2">
                  Student ID
                  <span className="material-symbols-outlined text-[14px] text-on-surface-variant">lock</span>
                </label>
                <input
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-surface-variant outline-none cursor-not-allowed"
                  value={profile.studentId}
                  disabled
                  type="text"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-primary mb-2">Program</label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                  value={draft.program}
                  onChange={(e) => updateDraft("program", e.target.value)}
                  disabled={!editingInfo}
                  type="text"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-primary mb-2">Level / Year</label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                  value={draft.level}
                  onChange={(e) => updateDraft("level", e.target.value)}
                  disabled={!editingInfo}
                  type="text"
                />
              </div>
            </div>

            {editingInfo && (
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={cancelInfo}
                  className="px-5 py-2.5 rounded-lg font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveInfo}
                  disabled={savingInfo}
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {savingInfo ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </section>

          {/* Contact details */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-headline-md text-headline-md text-primary flex items-center gap-2">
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
                <label className="block font-label-md text-label-md text-primary mb-2">Email Address</label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                  value={draft.email}
                  onChange={(e) => updateDraft("email", e.target.value)}
                  disabled={!editingContact}
                  type="email"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-primary mb-2">Phone Number</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-body-md text-on-surface-variant">
                    +233
                  </span>
                  <input
                    className="w-full bg-surface border border-outline-variant rounded-lg pl-16 pr-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                    value={draft.phone}
                    onChange={(e) => updateDraft("phone", e.target.value)}
                    disabled={!editingContact}
                    type="tel"
                    placeholder="XX XXX XXXX"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block font-label-md text-label-md text-primary mb-2">Home Address</label>
                <input
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all disabled:bg-surface-container-low disabled:text-on-surface-variant"
                  value={draft.address}
                  onChange={(e) => updateDraft("address", e.target.value)}
                  disabled={!editingContact}
                  type="text"
                />
              </div>
            </div>

            {editingContact && (
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={cancelContact}
                  className="px-5 py-2.5 rounded-lg font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveContact}
                  disabled={savingContact}
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {savingContact ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </section>

          {/* Change password */}
          <section className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20">
            <h3 className="font-headline-md text-headline-md text-primary flex items-center gap-2 mb-6">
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
                Use at least 8 characters. We recommend mixing letters, numbers, and a symbol.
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
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                >
                  {savingPwd ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right column */}
        <div className="lg:col-span-4 flex flex-col gap-stack-md">
          <aside className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.04)] border border-outline-variant/20 flex flex-col items-center text-center sticky top-24">
            <div className="w-24 h-24 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center mb-4">
              <span className="font-headline-lg text-[28px] text-primary">{initials || "?"}</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-primary">{profile.fullName || "Your Name"}</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">{profile.program || "Program not set"}</p>
            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-outline-variant text-primary font-label-md text-label-md hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">photo_camera</span>
              Change Photo
            </button>
          </aside>

          <aside className="relative bg-primary overflow-hidden rounded-2xl p-8 shadow-[0px_10px_30px_rgba(26,43,76,0.12)]">
            <div className="absolute -right-10 -bottom-10 opacity-10">
              <span className="material-symbols-outlined" style={{ fontSize: "160px" }}>
                shield_person
              </span>
            </div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4 border border-secondary/30">
                <span className="material-symbols-outlined text-secondary-container">verified_user</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-surface-container-lowest mb-3">Keep Your Account Secure</h3>
              <p className="font-body-sm text-body-sm text-surface-container-lowest/80 leading-relaxed">
                Update your password regularly and make sure your contact details are current so we
                can reach you about dues, results, and important announcements.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function PasswordField({ label, value, onChange, show, onToggle }) {
  return (
    <div>
      <label className="block font-label-md text-label-md text-primary mb-2">{label}</label>
      <div className="relative">
        <input
          className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 pr-12 font-body-md text-on-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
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
          <span className="material-symbols-outlined text-[20px]">
            {show ? "visibility_off" : "visibility"}
          </span>
        </button>
      </div>
    </div>
  );
}