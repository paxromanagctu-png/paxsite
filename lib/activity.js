// Server-only: write an entry to the activity (audit) log. Never throws — a log
// failure must not break the action it records. See lib/auditActions.js for actions.
import { prisma } from "@/lib/prisma";

/** actorId: the person who did it, or null for automatic entries. */
export function logActivity(action, target, actorId = null) {
  return prisma.auditLog
    .create({ data: { actorId, action, target: String(target).slice(0, 500) } })
    .catch((err) => console.error(`[activity] ${action}:`, err.message));
}
