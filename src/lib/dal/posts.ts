import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq, and, desc, lte, gte, or, ilike, sql } from "drizzle-orm";
import { requireSuperAdmin, requireDepartmentAccess, canAccessDepartment } from "@/lib/auth/permissions";

// ============================================================================
// PUBLIC ACCESS (published posts only)
// ============================================================================

export async function getPublicNews({
  limit = 12,
  offset = 0,
  departmentId,
  search,
}: {
  limit?: number;
  offset?: number;
  departmentId?: string;
  search?: string;
} = {}) {
  const conditions = [
    eq(posts.type, "news"),
    eq(posts.status, "published"),
    lte(posts.publishedAt, new Date()),
  ];

  if (departmentId) {
    conditions.push(eq(posts.departmentId, departmentId));
  }

  if (search) {
    conditions.push(
      or(
        ilike(sql`${posts.title}->>'fr'`, `%${search}%`),
        ilike(sql`${posts.title}->>'ht'`, `%${search}%`),
        ilike(sql`${posts.title}->>'en'`, `%${search}%`),
        ilike(sql`${posts.excerpt}->>'fr'`, `%${search}%`),
        ilike(sql`${posts.excerpt}->>'ht'`, `%${search}%`),
        ilike(sql`${posts.excerpt}->>'en'`, `%${search}%`)
      )!
    );
  }

  return await db.query.posts.findMany({
    where: and(...conditions),
    orderBy: desc(posts.publishedAt),
    limit,
    offset,
  });
}

export async function getPublicEvents({
  limit = 12,
  offset = 0,
  departmentId,
  upcoming = true,
  month,
  year,
}: {
  limit?: number;
  offset?: number;
  departmentId?: string;
  upcoming?: boolean;
  month?: number;
  year?: number;
} = {}) {
  const conditions = [
    eq(posts.type, "event"),
    eq(posts.status, "published"),
    lte(posts.publishedAt, new Date()),
  ];

  if (departmentId) {
    conditions.push(eq(posts.departmentId, departmentId));
  }

  const now = new Date();

  if (month !== undefined && year !== undefined) {
    // Filter by specific month
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);
    conditions.push(gte(posts.eventStart, monthStart));
    conditions.push(lte(posts.eventStart, monthEnd));
  } else if (upcoming) {
    // Only future events
    conditions.push(gte(posts.eventStart, now));
  } else {
    // Only past events
    conditions.push(lte(posts.eventStart, now));
  }

  return await db.query.posts.findMany({
    where: and(...conditions),
    orderBy: upcoming
      ? (posts, { asc }) => [asc(posts.eventStart)]
      : desc(posts.eventStart),
    limit,
    offset,
  });
}

export async function getRelatedPosts(
  currentSlug: string,
  type: "news" | "event",
  departmentId: string | null,
  limit = 3
) {
  const conditions = [
    eq(posts.type, type),
    eq(posts.status, "published"),
    lte(posts.publishedAt, new Date()),
    sql`${posts.slug} != ${currentSlug}`,
  ];

  // Prioritize same department
  if (departmentId) {
    conditions.push(eq(posts.departmentId, departmentId));
  }

  return await db.query.posts.findMany({
    where: and(...conditions),
    orderBy: desc(posts.publishedAt),
    limit,
  });
}

export async function getPublicPosts(type?: "news" | "event", limit = 10) {
  const conditions = [
    eq(posts.status, "published"),
    lte(posts.publishedAt, new Date()),
  ];

  if (type) {
    conditions.push(eq(posts.type, type));
  }

  return await db.query.posts.findMany({
    where: and(...conditions),
    orderBy: desc(posts.publishedAt),
    limit,
  });
}

export async function getPublicPostSlugs(type?: "news" | "event") {
  const conditions = [eq(posts.status, "published"), lte(posts.publishedAt, new Date())];

  if (type) {
    conditions.push(eq(posts.type, type));
  }

  const result = await db
    .select({ slug: posts.slug })
    .from(posts)
    .where(and(...conditions));

  return result.map((r) => r.slug);
}

export async function getPublicPostBySlug(slug: string) {
  return await db.query.posts.findFirst({
    where: and(
      eq(posts.slug, slug),
      eq(posts.status, "published"),
      lte(posts.publishedAt, new Date())
    ),
  });
}

export async function getPublicUpcomingEvents(limit = 10) {
  return await db.query.posts.findMany({
    where: and(
      eq(posts.type, "event"),
      eq(posts.status, "published"),
      lte(posts.publishedAt, new Date())
    ),
    orderBy: (posts, { asc }) => [asc(posts.eventStart)],
    limit,
  });
}

export async function getPublicDepartmentEvents(
  departmentId: string,
  limit = 10
) {
  return await db.query.posts.findMany({
    where: and(
      eq(posts.type, "event"),
      eq(posts.departmentId, departmentId),
      eq(posts.status, "published"),
      lte(posts.publishedAt, new Date())
    ),
    orderBy: (posts, { asc }) => [asc(posts.eventStart)],
    limit,
  });
}

// ============================================================================
// ADMIN ACCESS
// ============================================================================

export async function getAllPostsForAdmin() {
  const user = await db.query.user.findFirst(); // placeholder - should come from session
  // Super admins see all, dept admins see only their departments + global posts
  return await db.query.posts.findMany({
    orderBy: desc(posts.createdAt),
  });
}

export async function getPostByIdForAdmin(id: string) {
  const post = await db.query.posts.findFirst({
    where: eq(posts.id, id),
  });

  if (!post) {
    throw new Error("Post not found");
  }

  // Check access if post is department-specific
  if (post.departmentId) {
    const hasAccess = await canAccessDepartment(post.departmentId);
    if (!hasAccess) {
      throw new Error("Forbidden: cannot access this post");
    }
  }

  return post;
}

export async function createPost(data: typeof posts.$inferInsert) {
  // Check department access if post is department-specific
  if (data.departmentId) {
    await requireDepartmentAccess(data.departmentId);
  } else {
    await requireSuperAdmin();
  }

  const [post] = await db.insert(posts).values(data).returning();
  return post;
}

export async function updatePost(
  id: string,
  data: Partial<typeof posts.$inferInsert>
) {
  const post = await getPostByIdForAdmin(id);

  // Check department access
  if (post.departmentId) {
    await requireDepartmentAccess(post.departmentId);
  } else {
    await requireSuperAdmin();
  }

  const [updated] = await db
    .update(posts)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();

  return updated;
}

export async function deletePost(id: string) {
  const post = await getPostByIdForAdmin(id);

  if (post.departmentId) {
    await requireDepartmentAccess(post.departmentId);
  } else {
    await requireSuperAdmin();
  }

  await db.delete(posts).where(eq(posts.id, id));
}
