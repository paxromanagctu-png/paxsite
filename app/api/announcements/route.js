import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const announcements = await prisma.announcement.findMany({
    where: {
      status: "PUBLISHED",
      audience: { in: ["PUBLIC", "PUBLIC_ONLY"] },
      ...(category && category !== "ALL" ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      body: true,
      category: true,
      isUrgent: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ announcements });
}
