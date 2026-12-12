import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { eq } from "drizzle-orm";

// ============================================================================
// PUBLIC ACCESS
// ============================================================================

export async function getPublicTestimonials() {
  return await db.query.testimonials.findMany({
    where: eq(testimonials.isPublic, true),
  });
}
