import { db } from "@/db";
import { teamMembers } from "@/db/schema";

// ============================================================================
// PUBLIC ACCESS
// ============================================================================

export async function getPublicTeamMembers() {
  return await db.query.teamMembers.findMany({
    orderBy: (teamMembers, { asc }) => [asc(teamMembers.sortOrder)],
  });
}
