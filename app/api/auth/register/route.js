import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { normalisePhone } from "@/lib/phone";
import { sendSystemEmail } from "@/lib/email";
import { logActivity } from "@/lib/activity";
import { passwordProblem } from "@/lib/passwords";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export async function POST(request) {
  try {
    const limited = await rateLimit(`register:${clientIp(request)}`, 100, 60 * 60);
    if (!limited.ok) {
      return NextResponse.json({ error: "Too many registrations from this network. Please try again later." }, { status: 429 });
    }

    const { name, email, password, studentId, phone, enrolledAt } = await request.json();

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || !name.trim() || !email.trim() || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }
    const problem = passwordProblem(password, { email: email.trim(), name: name.trim() });
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    if (name.trim().length > 100 || email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || String(studentId || "").length > 30) {
      return NextResponse.json({ error: "Please check your name, email and student ID" }, { status: 400 });
    }

    const enrolled = /^\d{4}-\d{2}$/.test(enrolledAt || "") ? new Date(`${enrolledAt}-01T00:00:00Z`) : null;
    if (!enrolled || enrolled > new Date() || enrolled.getUTCFullYear() < 2000) {
      return NextResponse.json({ error: "Please enter the month and year you started at GCTU" }, { status: 400 });
    }

    const phoneNumber = normalisePhone(phone);
    if (!phoneNumber) {
      return NextResponse.json({ error: "Please enter a valid Ghana phone number, e.g. 024 000 0000" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // The membership end date is set when an admin approves the account.
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        studentId: studentId?.trim() || null,
        phone: phoneNumber,
        enrolledAt: enrolled,
        role: "STUDENT",
        status: "PENDING",
      },
    });

    await Promise.all([
      sendSystemEmail("registered", user.email, { name: user.name }),
      logActivity("STUDENT_REGISTERED", `${user.name} (${user.email}) registered and is waiting for approval`, user.id),
    ]);

    return NextResponse.json({
      message: "Registration submitted. You'll receive an email once an admin approves your account.",
    });
  } catch (err) {
    console.error("Registration failed:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
