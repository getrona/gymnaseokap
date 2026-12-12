"use server";

import { revalidateTag } from "next/cache";
import { db } from "@/db";
import { members, auditLog } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";

export async function updateMemberStatus(
  memberId: string,
  status: "active" | "inactive" | "suspended"
) {
  try {
    const { user } = await requireUser();

    // Get member to check department access
    const member = await db.query.members.findFirst({
      where: eq(members.id, memberId),
    });

    if (!member) {
      return { success: false, error: "Membre non trouvé" };
    }

    // Check access
    const hasAccess = await canAccessDepartment(member.departmentId);
    if (!hasAccess) {
      return { success: false, error: "Accès refusé" };
    }

    // Update status
    const [updated] = await db
      .update(members)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(members.id, memberId))
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "update",
      tableName: "members",
      recordId: memberId,
      diff: {
        field: "status",
        before: member.status,
        after: status,
      },
    });

    // Revalidate
    revalidateTag(`department-${member.departmentId}`);

    return { success: true, data: updated };
  } catch (error) {
    console.error("Update member status error:", error);
    return { success: false, error: "Échec de la mise à jour du statut" };
  }
}
