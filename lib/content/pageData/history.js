// Server-only: approved timeline entries for the Our History page.
import { prisma } from "@/lib/prisma";

export default async function loadHistoryData() {
  const entries = await prisma.historyEntry
    .findMany({
      where: { status: "APPROVED" },
      orderBy: [{ year: "asc" }, { createdAt: "asc" }],
      select: { id: true, title: true, body: true, year: true, photoUrl: true, submittedBy: true },
    })
    .catch((err) => {
      console.error("[history] entries:", err.message);
      return [];
    });
  return { entries };
}
