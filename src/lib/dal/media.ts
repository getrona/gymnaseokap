import { db } from "@/db";
import { media } from "@/db/schema";
import { eq, and, inArray, desc } from "drizzle-orm";
import {
  requireSuperAdmin,
  requireDepartmentAccess,
  canAccessDepartment,
} from "@/lib/auth/permissions";

// ============================================================================
// PUBLIC ACCESS (published media only)
// ============================================================================

export async function getPublicGalleryMedia({
  limit = 24,
  offset = 0,
  album,
  departmentId,
  projectId,
}: {
  limit?: number;
  offset?: number;
  album?: string;
  departmentId?: string;
  projectId?: string;
} = {}) {
  const conditions = [eq(media.isPublished, true)];
  
  if (album) {
    conditions.push(eq(media.album, album));
  }
  if (departmentId) {
    conditions.push(eq(media.departmentId, departmentId));
  }
  if (projectId) {
    conditions.push(eq(media.projectId, projectId));
  }

  const items = await db.query.media.findMany({
    where: and(...conditions),
    orderBy: [desc(media.sortOrder), desc(media.createdAt)],
    limit,
    offset,
  });

  return items;
}

export async function getPublicGalleryAlbums() {
  const result = await db
    .selectDistinct({ album: media.album })
    .from(media)
    .where(and(eq(media.isPublished, true)))
    .orderBy(media.album);

  return result
    .map((r) => r.album)
    .filter((album): album is string => album !== null && album !== "");
}

export async function getPublicMediaForDepartment(
  departmentId: string,
  limit = 12
) {
  return await db.query.media.findMany({
    where: and(
      eq(media.departmentId, departmentId),
      eq(media.isPublished, true)
    ),
    orderBy: desc(media.createdAt),
    limit,
  });
}

export async function getPublicMediaForProject(projectId: string, limit = 12) {
  return await db.query.media.findMany({
    where: and(eq(media.projectId, projectId), eq(media.isPublished, true)),
    orderBy: desc(media.createdAt),
    limit,
  });
}

// ============================================================================
// ADMIN ACCESS
// ============================================================================

export async function getAllMediaForAdmin() {
  // TODO: filter by allowed departments for dept_admin
  return await db.query.media.findMany({
    orderBy: desc(media.createdAt),
  });
}

export async function getMediaByIdForAdmin(id: string) {
  const item = await db.query.media.findFirst({
    where: eq(media.id, id),
  });

  if (!item) {
    throw new Error("Media not found");
  }

  // Check department access if media belongs to a department
  if (item.departmentId) {
    const hasAccess = await canAccessDepartment(item.departmentId);
    if (!hasAccess) {
      throw new Error("Forbidden: cannot access this media");
    }
  }

  return item;
}

export async function createMedia(data: typeof media.$inferInsert) {
  // Check department access if media belongs to a department
  if (data.departmentId) {
    await requireDepartmentAccess(data.departmentId);
  } else {
    await requireSuperAdmin();
  }

  const [item] = await db.insert(media).values(data).returning();
  return item;
}

export async function updateMedia(
  id: string,
  data: Partial<typeof media.$inferInsert>
) {
  const item = await getMediaByIdForAdmin(id);

  if (item.departmentId) {
    await requireDepartmentAccess(item.departmentId);
  } else {
    await requireSuperAdmin();
  }

  const [updated] = await db
    .update(media)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(media.id, id))
    .returning();

  return updated;
}

export async function deleteMedia(id: string) {
  const item = await getMediaByIdForAdmin(id);

  if (item.departmentId) {
    await requireDepartmentAccess(item.departmentId);
  } else {
    await requireSuperAdmin();
  }

  await db.delete(media).where(eq(media.id, id));
}
