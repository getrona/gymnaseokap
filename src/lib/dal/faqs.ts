import { db } from "@/db";
import { faqs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireSuperAdmin } from "@/lib/auth/permissions";

// ============================================================================
// PUBLIC ACCESS
// ============================================================================

export async function getPublicFaqs() {
  return await db.query.faqs.findMany({
    orderBy: (faqs, { asc }) => [asc(faqs.sortOrder)],
  });
}

// ============================================================================
// ADMIN ACCESS
// ============================================================================

export async function getAllFaqsForAdmin() {
  await requireSuperAdmin();

  return await db.query.faqs.findMany({
    orderBy: (faqs, { asc }) => [asc(faqs.sortOrder)],
  });
}

export async function createFaq(data: typeof faqs.$inferInsert) {
  await requireSuperAdmin();

  const [faq] = await db.insert(faqs).values(data).returning();
  return faq;
}

export async function updateFaq(
  id: string,
  data: Partial<typeof faqs.$inferInsert>
) {
  await requireSuperAdmin();

  const [updated] = await db
    .update(faqs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(faqs.id, id))
    .returning();

  return updated;
}

export async function deleteFaq(id: string) {
  await requireSuperAdmin();

  await db.delete(faqs).where(eq(faqs.id, id));
}
