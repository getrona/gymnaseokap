import { db } from "@/db";
import { timelineEvents } from "@/db/schema";

// ============================================================================
// PUBLIC ACCESS
// ============================================================================

export async function getPublicTimelineEvents() {
  return await db.query.timelineEvents.findMany({
    orderBy: (timelineEvents, { asc }) => [asc(timelineEvents.year), asc(timelineEvents.sortOrder)],
  });
}
