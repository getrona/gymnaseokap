"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { departments, auditLog } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";
import { departmentSchema } from "@/lib/validators/admin";

type DepartmentInput = z.infer<typeof departmentSchema>;

export async function updateDepartmentSettings(
  id: string,
  data: {
    description: { fr: string; ht: string; en: string };
    ageGroups?: { fr: string; ht: string; en: string };
    contactWhatsapp?: string;
    contactPhone?: string;
    coverImage?: string | null;
  }
) {
  try {
    const { user } = await requireUser();

    // Check access
    const hasAccess = await canAccessDepartment(id);
    if (!hasAccess) {
      return { success: false, error: "Accès refusé" };
    }

    // Get existing
    const existing = await db.query.departments.findFirst({
      where: eq(departments.id, id),
    });

    if (!existing) {
      return { success: false, error: "Département non trouvé" };
    }

    // Update department
    const [updated] = await db
      .update(departments)
      .set({
        description: data.description,
        ageGroups: data.ageGroups || null,
        contactWhatsapp: data.contactWhatsapp || null,
        contactPhone: data.contactPhone || null,
        coverImage: data.coverImage || null,
        updatedAt: new Date(),
      })
      .where(eq(departments.id, id))
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "update",
      tableName: "departments",
      recordId: id,
      diff: {
        field: "settings",
        before: {
          description: existing.description,
          ageGroups: existing.ageGroups,
          coverImage: existing.coverImage,
        },
        after: data,
      },
    });

    // Revalidate
    revalidateTag("departments");
    revalidateTag(`department-${id}`);

    return { success: true, data: updated };
  } catch (error) {
    console.error("Update department settings error:", error);
    return { success: false, error: "Échec de la mise à jour des paramètres" };
  }
}

export async function createDepartment(input: DepartmentInput) {
  try {
    const { user } = await requireUser();

    // Validate input
    const validated = departmentSchema.parse(input);

    // Generate slug
    const slug = validated.name.fr
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Insert department (let DB generate id with defaultRandom)
    const [newDepartment] = await db
      .insert(departments)
      .values({
        name: validated.name,
        slug,
        shortDescription: validated.description || { fr: "", ht: "", en: "" },
        description: validated.description && validated.description.fr ? validated.description : null,
        category: "autre", // Default category
        colorAccent: validated.colorAccent,
        isPublic: true,
        sortOrder: 0,
      })
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "create",
      tableName: "departments",
      recordId: newDepartment.id,
      diff: { created: validated },
    });

    // Revalidate
    revalidateTag("departments");

    return { success: true, data: newDepartment };
  } catch (error) {
    console.error("Create department error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Données invalides" };
    }
    return { success: false, error: "Échec de la création du département" };
  }
}

export async function updateDepartment(id: string, input: DepartmentInput) {
  try {
    const { user } = await requireUser();

    // Validate input
    const validated = departmentSchema.parse(input);

    // Get existing
    const existing = await db.query.departments.findFirst({
      where: eq(departments.id, id),
    });

    if (!existing) {
      return { success: false, error: "Département non trouvé" };
    }

    // Generate slug
    const slug = validated.name.fr
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Update department
    const [updated] = await db
      .update(departments)
      .set({
        name: validated.name,
        slug,
        shortDescription: validated.description || { fr: "", ht: "", en: "" },
        description: validated.description && validated.description.fr ? validated.description : null,
        colorAccent: validated.colorAccent,
        updatedAt: new Date(),
      })
      .where(eq(departments.id, id))
      .returning();

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "update",
      tableName: "departments",
      recordId: id,
      diff: {
        before: {
          name: existing.name,
          description: existing.description,
          colorAccent: existing.colorAccent,
        },
        after: validated,
      },
    });

    // Revalidate
    revalidateTag("departments");

    return { success: true, data: updated };
  } catch (error) {
    console.error("Update department error:", error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Données invalides" };
    }
    return { success: false, error: "Échec de la mise à jour du département" };
  }
}

export async function deleteDepartment(id: string) {
  try {
    const { user } = await requireUser();

    // Get existing
    const existing = await db.query.departments.findFirst({
      where: eq(departments.id, id),
    });

    if (!existing) {
      return { success: false, error: "Département non trouvé" };
    }

    // Delete department (cascade will handle related records)
    await db.delete(departments).where(eq(departments.id, id));

    // Audit log
    await db.insert(auditLog).values({
      userId: user.id,
      action: "delete",
      tableName: "departments",
      recordId: id,
      diff: { deleted: { name: existing.name } },
    });

    // Revalidate
    revalidateTag("departments");

    return { success: true };
  } catch (error) {
    console.error("Delete department error:", error);
    return { success: false, error: "Échec de la suppression du département" };
  }
}
