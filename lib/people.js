// Server-only: the People of the Society (patrons, past executives, key people).
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { PERSON_GROUPS, compareTerms } from "@/lib/content/recordSpecs";

export const PEOPLE_PATHS = ["/about", "/about/past-executives"];

export function peopleChanged() {
  for (const path of PEOPLE_PATHS) revalidatePath(path);
}

const SELECT = { id: true, group: true, name: true, role: true, term: true, bio: true, photoUrl: true, displayOrder: true };

/** Everyone, sorted for display: by group, then (past executives only) term newest first, then chosen order. */
export async function getPeople(where = {}) {
  const people = await prisma.societyPerson
    .findMany({ where, select: SELECT, orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] })
    .catch((err) => {
      console.error("[people]", err.message);
      return [];
    });
  const groupOrder = Object.keys(PERSON_GROUPS);
  return people.sort(
    (a, b) =>
      groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) ||
      (a.group === "PAST_EXECUTIVE" ? compareTerms(a.term, b.term) : 0) ||
      a.displayOrder - b.displayOrder
  );
}

/** Past executives grouped by term: [{ term, people: [...] }], newest term first. */
export function groupByTerm(people) {
  const terms = new Map();
  for (const p of people) {
    const key = p.term || "";
    if (!terms.has(key)) terms.set(key, []);
    terms.get(key).push(p);
  }
  return [...terms].map(([term, list]) => ({ term, people: list }));
}

/** Group-specific checks on top of PERSON_FIELDS (adds to `errors`). */
export function checkPerson(group, data, errors) {
  if (!PERSON_GROUPS[group]) errors.group = "Choose a group.";
  else if (PERSON_GROUPS[group].termRequired && !data.term) {
    errors.term = "Add the term they served, e.g. 2022/2023.";
  }
}

