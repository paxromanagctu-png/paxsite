// Server-only: records shown on the About page.
import { prisma } from "@/lib/prisma";
import { getPeople } from "@/lib/people";

export default async function loadAboutData() {
  const [executives, people, pastExecutiveCount] = await Promise.all([
    prisma.executive
      .findMany({
        orderBy: { displayOrder: "asc" },
        select: { id: true, name: true, position: true, photoUrl: true, quote: true },
      })
      .catch((err) => {
        console.error("[about] executives:", err.message);
        return [];
      }),
    getPeople({ group: { in: ["PATRON", "KEY_PERSON"] } }),
    prisma.societyPerson.count({ where: { group: "PAST_EXECUTIVE" } }).catch(() => 0),
  ]);
  return {
    executives,
    patrons: people.filter((p) => p.group === "PATRON"),
    keyPeople: people.filter((p) => p.group === "KEY_PERSON"),
    pastExecutiveCount,
  };
}
