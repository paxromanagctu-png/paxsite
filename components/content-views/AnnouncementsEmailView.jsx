"use client";

// Preview of the announcement email (Content Management → Announcements → Email screen).
// Renders the exact HTML that is sent, using the latest announcement as the sample.
// Section ids must match the `anchor` of each group in lib/content/definitions/announcements.js.
import { useEffect, useState } from "react";
import { announcementEmail } from "@/lib/emailTemplates";

const SAMPLE = {
  title: "Lenten Retreat this Saturday",
  body: "Join us at the Campus Chapel from 9:00 AM for a morning of prayer, reflection and fellowship. Everyone is welcome — bring a friend!",
};

export default function AnnouncementsEmailView({ content, data = {} }) {
  const sample = data.announcements?.[0] || SAMPLE;
  // Read after the first render so the server and browser HTML match.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const { subject, html } = announcementEmail({
    title: sample.title,
    body: sample.body,
    text: content,
    design: sample.emailDesign,
    category: sample.category,
    isUrgent: sample.isUrgent,
    siteUrl: origin,
  });

  return (
    <div id="email" className="pt-24 md:pt-8 pb-16 px-4 max-w-[720px] mx-auto scroll-mt-24">
      <div className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-outline-variant text-body-sm space-y-0.5">
          <p className="text-on-surface-variant">
            <span className="font-semibold text-on-surface">Subject:</span> {subject}
          </p>
          <p className="text-on-surface-variant text-[12px]">
            {data.announcements?.[0] ? "Showing your latest announcement as an example." : "Showing an example announcement."}
          </p>
        </div>
        <iframe title="Announcement email" srcDoc={html} className="w-full border-0 block" style={{ height: 720 }} sandbox="" />
      </div>
    </div>
  );
}
