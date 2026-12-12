import { db } from "@/db";
import { departmentAdmins } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireUser, requireSuperAdmin as requireSuper } from "./session";

export { requireUser, requireSuperAdmin } from "./session";

/**
 * Get all department IDs that the current user can access.
 * Super admins get all departments, dept admins get their assigned departments.
 */
export async function getAllowedDepartmentIds(): Promise<string[]> {
  const { user } = await requireUser();

  if (user.role === "super_admin") {
    return ["*"]; // Special marker for "all departments"
  }

  const assignments = await db
    .select({ departmentId: departmentAdmins.departmentId })
    .from(departmentAdmins)
    .where(eq(departmentAdmins.userId, user.id));

  return assignments.map((a) => a.departmentId);
}

/**
 * Require that the current user has access to a specific department.
 * Super admins always pass. Dept admins must be assigned to this department.
 * 
 * @throws Error if user lacks access
 */
export async function requireDepartmentAccess(
  departmentId: string
): Promise<void> {
  const { user } = await requireUser();

  if (user.role === "super_admin") {
    return; // Super admins have access to all departments
  }

  const assignment = await db.query.departmentAdmins.findFirst({
    where: and(
      eq(departmentAdmins.userId, user.id),
      eq(departmentAdmins.departmentId, departmentId)
    ),
  });

  if (!assignment) {
    throw new Error(
      `Forbidden: user does not have access to department ${departmentId}`
    );
  }
}

/**
 * Check if the current user has access to a department without throwing.
 * Returns true if user has access, false otherwise.
 */
export async function canAccessDepartment(
  departmentId: string
): Promise<boolean> {
  try {
    await requireDepartmentAccess(departmentId);
    return true;
  } catch {
    return false;
  }
}

/**
 * Filter a list of department IDs to only those the user can access.
 */
export async function filterAccessibleDepartments(
  departmentIds: string[]
): Promise<string[]> {
  const allowedIds = await getAllowedDepartmentIds();

  if (allowedIds.includes("*")) {
    return departmentIds;
  }

  return departmentIds.filter((id) => allowedIds.includes(id));
}
