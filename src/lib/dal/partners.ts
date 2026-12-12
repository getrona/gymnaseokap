import { db } from "@/db";
import { partners } from "@/db/schema";

// ============================================================================
// PUBLIC ACCESS
// ============================================================================

export async function getPublicPartners() {
  return await db.query.partners.findMany({
    orderBy: (partners, { asc }) => [asc(partners.sortOrder)],
  });
}
