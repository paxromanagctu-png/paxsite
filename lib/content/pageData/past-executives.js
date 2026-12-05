// Server-only: past executives grouped by term, newest first.
import { getPeople, groupByTerm } from "@/lib/people";

export default async function loadPastExecutivesData() {
  return { terms: groupByTerm(await getPeople({ group: "PAST_EXECUTIVE" })) };
}
