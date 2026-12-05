import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";
import { getSettings, membershipEnd, ledgerFor, monthLabel } from "@/lib/dues";
import { getPageContent } from "@/lib/content/getPageContent";
import { normalisePhone } from "@/lib/phone";
import { logActivity } from "@/lib/activity";
import { sendSystemEmail } from "@/lib/email";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      studentId: true,
      program: true,
      level: true,
      email: true,
      phone: true,
      address: true,
      enrolledAt: true,
      membershipEndsAt: true,
      createdAt: true,
      passwordChangedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const [ledger, text] = await Promise.all([ledgerFor(session.user.id), getPageContent("member-messages")]);

  // Match the shape the profile page component expects
  return NextResponse.json({
    fullName: user.name,
    studentId: user.studentId,
    program: user.program || "",
    level: user.level || "",
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
    enrolledAt: user.enrolledAt,
    membershipEndsAt: user.membershipEndsAt,
    memberSince: user.createdAt,
    passwordChangedAt: user.passwordChangedAt,
    dues: {
      rate: ledger.rate,
      balance: ledger.balance,
      paidThrough: ledger.paidThrough ? monthLabel(ledger.paidThrough) : null,
    },
    text: {
      securityHeading: text["member-messages.portal.securityHeading"],
      securityBody: text["member-messages.portal.securityBody"],
    },
  });
}

export async function PATCH(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) || {};

  // Only these fields can be changed here — never role, status, studentId, etc.
  const LIMITS = { fullName: 100, program: 100, level: 20, address: 200 };
  const data = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    if (!(key in body)) continue;
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (value.length > max) return NextResponse.json({ error: `Please keep it to ${max} characters.`, field: key }, { status: 400 });
    if (key === "fullName") {
      if (value.length < 2) return NextResponse.json({ error: "Please enter your full name.", field: key }, { status: 400 });
      data.name = value;
    } else data[key] = value || null;
  }
  if ("phone" in body) {
    const phone = normalisePhone(body.phone);
    if (!phone) return NextResponse.json({ error: "Please enter a valid Ghana phone number, e.g. 024 000 0000.", field: "phone" }, { status: 400 });
    data.phone = phone;
  }
  if ("email" in body) {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Please enter a valid email address.", field: "email" }, { status: 400 });
    const taken = await prisma.user.findFirst({ where: { email, NOT: { id: session.user.id } }, select: { id: true } });
    if (taken) return NextResponse.json({ error: "Another account already uses that email.", field: "email" }, { status: 409 });
    data.email = email;
  }

  // Students who registered before enrollment dates were collected may add theirs
  // once; after that only an admin can change it (Dues page).
  if (body.enrolledAt) {
    const current = await prisma.user.findUnique({ where: { id: session.user.id }, select: { enrolledAt: true } });
    const d = /^\d{4}-\d{2}$/.test(body.enrolledAt) ? new Date(`${body.enrolledAt}-01T00:00:00Z`) : null;
    if (current.enrolledAt) return NextResponse.json({ error: "Your enrollment date is already set. Ask an exco member to change it." }, { status: 400 });
    if (!d || d > new Date() || d.getUTCFullYear() < 2000) return NextResponse.json({ error: "Enter the month and year you started at GCTU." }, { status: 400 });
    const { membershipMonths } = await getSettings();
    data.enrolledAt = d;
    data.membershipEndsAt = membershipEnd(d, membershipMonths);
  }

  try {
    const before = await prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, phone: true, program: true, level: true, address: true } });
    const updated = await prisma.user.update({ where: { id: session.user.id }, data });
    const changed = Object.keys(data).filter((k) => k === "enrolledAt" || (k !== "membershipEndsAt" && String(before?.[k] ?? "") !== String(data[k] ?? "")));
    if (changed.length) {
      const names = { name: "name", email: "email", phone: "phone", program: "programme", level: "level", address: "address", enrolledAt: "enrollment date" };
      await logActivity("UPDATED_PROFILE", `${updated.name} changed their ${changed.map((k) => names[k] || k).join(", ")}`, updated.id);
      // Let the old address know, in case someone else changed it.
      if (changed.includes("email") && before?.email) {
        await sendSystemEmail("emailChanged", before.email, { name: updated.name, email: updated.email });
      }
    }
    return NextResponse.json({ message: "Profile updated." });
  } catch (err) {
    console.error("Profile update failed:", err);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}