"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { departmentSchedules, auditLog } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";

const scheduleSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  groupLabel: z.object({
    fr: z.string(),
    ht: z.string(),
    en: z.string(),
  }).optional(),
});

type ScheduleInput = z.infer<typeof scheduleSchema>;

export async function createSchedule(departmentId: string, data: ScheduleInput) {
  try {
    const { user } = await requireUser();

    // Check access
    const hasAccess = await canAccessDepartment(departmentId);
    if (!hasAccess) {
      return { success: false, error: "Accès refusé" };
    }

    // Validate input
    const validated = scheduleSchema.parse(data);

    // Insert schedule
    const [newSchedule] = await db
      .insert(departmentSchedules)
      .values({
        departmentId,
        dayOfWeek: validated.dayOfWeek,
        startTime: validated.startTime,
        endTime: validated.endTime,
        groupLabel: validated.groupLabel || null,
      })
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "create",
      tableName: "department_schedules",
      recordId: newSchedule.id,
      diff: { created: validated },
    });

    // Revalidate
    revalidateTag(`department-${departmentId}`);
    revalidateTag("departments");

    return { success: true, data: newSchedule };
  } catch (error) {
    console.error("Create schedule error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Données invalides" };
    }
    return { success: false, error: "Échec de la création de l'horaire" };
  }
}

export async function updateSchedule(id: string, data: ScheduleInput) {
  try {
    const { user } = await requireUser();

    // Get existing to check department access
    const existing = await db.query.departmentSchedules.findFirst({
      where: eq(departmentSchedules.id, id),
    });

    if (!existing) {
      return { success: false, error: "Horaire non trouvé" };
    }

    // Check access
    const hasAccess = await canAccessDepartment(existing.departmentId);
    if (!hasAccess) {
      return { success: false, error: "Accès refusé" };
    }

    // Validate input
    const validated = scheduleSchema.parse(data);

    // Update schedule
    const [updated] = await db
      .update(departmentSchedules)
      .set({
        dayOfWeek: validated.dayOfWeek,
        startTime: validated.startTime,
        endTime: validated.endTime,
        groupLabel: validated.groupLabel || null,
        updatedAt: new Date(),
      })
      .where(eq(departmentSchedules.id, id))
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "update",
      tableName: "department_schedules",
      recordId: id,
      diff: {
        before: {
          dayOfWeek: existing.dayOfWeek,
          startTime: existing.startTime,
          endTime: existing.endTime,
          groupLabel: existing.groupLabel,
        },
        after: validated,
      },
    });

    // Revalidate
    revalidateTag(`department-${existing.departmentId}`);
    revalidateTag("departments");

    return { success: true, data: updated };
  } catch (error) {
    console.error("Update schedule error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Données invalides" };
    }
    return { success: false, error: "Échec de la mise à jour de l'horaire" };
  }
}

export async function deleteSchedule(id: string) {
  try {
    const { user } = await requireUser();

    // Get existing to check department access
    const existing = await db.query.departmentSchedules.findFirst({
      where: eq(departmentSchedules.id, id),
    });

    if (!existing) {
      return { success: false, error: "Horaire non trouvé" };
    }

    // Check access
    const hasAccess = await canAccessDepartment(existing.departmentId);
    if (!hasAccess) {
      return { success: false, error: "Accès refusé" };
    }

    // Delete schedule
    await db.delete(departmentSchedules).where(eq(departmentSchedules.id, id));

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "delete",
      tableName: "department_schedules",
      recordId: id,
      diff: {
        deleted: {
          dayOfWeek: existing.dayOfWeek,
          startTime: existing.startTime,
          endTime: existing.endTime,
        },
      },
    });

    // Revalidate
    revalidateTag(`department-${existing.departmentId}`);
    revalidateTag("departments");

    return { success: true };
  } catch (error) {
    console.error("Delete schedule error:", error);
    return { success: false, error: "Échec de la suppression de l'horaire" };
  }
}
