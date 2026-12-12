import { db } from "@/db";
import { projects, projectNeeds, projectPhases, projectUpdates } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireSuperAdmin } from "@/lib/auth/permissions";

// ============================================================================
// PUBLIC ACCESS (published/public data only)
// ============================================================================

export async function getPublicProjectSlugs() {
  const result = await db
    .select({ slug: projects.slug })
    .from(projects);

  return result.map((r) => r.slug);
}

export async function getPublicProjects() {
  return await db.query.projects.findMany({
    where: eq(projects.status, "fundraising"),
    orderBy: (projects, { desc, asc }) => [
      desc(projects.isFeatured),
      asc(projects.sortOrder),
    ],
  });
}

export async function getPublicProjectBySlug(slug: string) {
  const project = await db.query.projects.findFirst({
    where: eq(projects.slug, slug),
    with: {
      needs: {
        orderBy: (needs, { asc }) => [asc(needs.sortOrder)],
      },
      phases: {
        orderBy: (phases, { asc }) => [asc(phases.sortOrder)],
      },
      updates: {
        orderBy: (updates, { desc }) => [desc(updates.publishedAt)],
        limit: 10,
      },
      expenses: {
        where: (expenses, { eq }) => eq(expenses.isPublic, true),
        orderBy: (expenses, { desc }) => [desc(expenses.spentOn)],
      },
      pledges: {
        where: (pledges, { eq }) => eq(pledges.showPublicly, true),
        orderBy: (pledges, { desc }) => [desc(pledges.createdAt)],
        limit: 50,
      },
    },
  });

  return project;
}

export async function getFeaturedProject() {
  return await db.query.projects.findFirst({
    where: eq(projects.isFeatured, true),
    with: {
      needs: {
        orderBy: (needs, { asc }) => [asc(needs.sortOrder)],
      },
      phases: {
        orderBy: (phases, { asc }) => [asc(phases.sortOrder)],
      },
    },
  });
}

// ============================================================================
// ADMIN ACCESS
// ============================================================================

export async function getAllProjectsForAdmin() {
  await requireSuperAdmin();

  return await db.query.projects.findMany({
    orderBy: (projects, { desc, asc }) => [
      desc(projects.isFeatured),
      asc(projects.sortOrder),
    ],
  });
}

export async function getProjectByIdForAdmin(id: string) {
  await requireSuperAdmin();

  return await db.query.projects.findFirst({
    where: eq(projects.id, id),
    with: {
      needs: {
        orderBy: (needs, { asc }) => [asc(needs.sortOrder)],
      },
      phases: {
        orderBy: (phases, { asc }) => [asc(phases.sortOrder)],
      },
      updates: {
        orderBy: (updates, { desc }) => [desc(updates.publishedAt)],
      },
      expenses: {
        orderBy: (expenses, { desc }) => [desc(expenses.spentOn)],
      },
      pledges: {
        orderBy: (pledges, { desc }) => [desc(pledges.createdAt)],
      },
    },
  });
}

export async function createProject(data: typeof projects.$inferInsert) {
  await requireSuperAdmin();

  const [project] = await db.insert(projects).values(data).returning();
  return project;
}

export async function updateProject(
  id: string,
  data: Partial<typeof projects.$inferInsert>
) {
  await requireSuperAdmin();

  const [updated] = await db
    .update(projects)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning();

  return updated;
}

export async function deleteProject(id: string) {
  await requireSuperAdmin();

  await db.delete(projects).where(eq(projects.id, id));
}

// ============================================================================
// PROJECT NEEDS
// ============================================================================

export async function createProjectNeed(data: typeof projectNeeds.$inferInsert) {
  await requireSuperAdmin();

  const [need] = await db.insert(projectNeeds).values(data).returning();
  return need;
}

export async function updateProjectNeed(
  id: string,
  data: Partial<typeof projectNeeds.$inferInsert>
) {
  await requireSuperAdmin();

  const [updated] = await db
    .update(projectNeeds)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(projectNeeds.id, id))
    .returning();

  return updated;
}

// ============================================================================
// PROJECT PHASES
// ============================================================================

export async function createProjectPhase(data: typeof projectPhases.$inferInsert) {
  await requireSuperAdmin();

  const [phase] = await db.insert(projectPhases).values(data).returning();
  return phase;
}

export async function updateProjectPhase(
  id: string,
  data: Partial<typeof projectPhases.$inferInsert>
) {
  await requireSuperAdmin();

  const [updated] = await db
    .update(projectPhases)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(projectPhases.id, id))
    .returning();

  return updated;
}

// ============================================================================
// PROJECT UPDATES
// ============================================================================

export async function createProjectUpdate(data: typeof projectUpdates.$inferInsert) {
  await requireSuperAdmin();

  const [update] = await db.insert(projectUpdates).values(data).returning();
  return update;
}
