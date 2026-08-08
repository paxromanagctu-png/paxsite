import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import prisma from "@/lib/prisma";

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
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  // Match the shape the profile page component expects
  return NextResponse.json({
    fullName: user.name,
    studentId: user.studentId,
    program: user.program || "",
    level: user.level || "",
    email: user.email,
    phone: user.phone || "",
    address: user.address || "",
  });
}

export async function PATCH(request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json();

  // Only allow specific fields to be updated — never role, status, studentId, etc.
  const allowed = ["fullName", "program", "level", "email", "phone", "address"];
  const data = {};
  for (const key of allowed) {
    if (key in body) {
      // map fullName -> name for the DB column
      if (key === "fullName") {
        data.name = body[key];
      } else {
        data[key] = body[key];
      }
    }
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data,
    });
    return NextResponse.json({ message: "Profile updated." });
  } catch (err) {
    console.error("Profile update failed:", err);
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }
}
Done