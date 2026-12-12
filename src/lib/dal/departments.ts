import { db } from "@/db";
import { departments, coaches, departmentSchedules } from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { requireSuperAdmin, requireDepartmentAccess, getAllowedDepartmentIds } from "@/lib/auth/permissions";

// ============================================================================
// PUBLIC ACCESS (no auth required, only published data)
// ============================================================================

export async function getPublicDepartments() {
  return await db.query.departments.findMany({
    where: eq(departments.isPublic, true),
    orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
  });
}

export async function getPublicDepartmentBySlug(slug: string) {
  return await db.query.departments.findFirst({
    where: and(eq(departments.slug, slug), eq(departments.isPublic, true)),
    with: {
      coaches: {
        where: eq(coaches.isPublic, true),
        orderBy: (coaches, { asc }) => [asc(coaches.sortOrder)],
      },
      schedules: {
        orderBy: (schedules, { asc }) => [asc(schedules.dayOfWeek), asc(schedules.startTime)],
      },
    },
  });
}

export async function getPublicDepartmentSlugs() {
  const depts = await db.query.departments.findMany({
    where: eq(departments.isPublic, true),
    columns: { slug: true },
  });
  return depts.map((d) => d.slug);
}

// ============================================================================
// ADMIN ACCESS (requires auth and department access)
// ============================================================================

export async function getDepartments() {
  const allowedIds = await getAllowedDepartmentIds();

  if (allowedIds.includes("*")) {
    return await db.query.departments.findMany({
      orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
    });
  }

  return await db.query.departments.findMany({
    where: inArray(departments.id, allowedIds),
    orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
  });
}

export async function getDepartmentById(id: string) {
  await requireDepartmentAccess(id);
  
  return await db.query.departments.findFirst({
    where: eq(departments.id, id),
  });
}

export async function getAllDepartmentsForAdmin() {
  const allowedIds = await getAllowedDepartmentIds();

  if (allowedIds.includes("*")) {
    return await db.query.departments.findMany({
      orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
    });
  }

  return await db.query.departments.findMany({
    where: inArray(departments.id, allowedIds),
    orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
  });
}

export async function getDepartmentByIdForAdmin(id: string) {
  await requireDepartmentAccess(id);

  return await db.query.departments.findFirst({
    where: eq(departments.id, id),
    with: {
      coaches: {
        orderBy: (coaches, { asc }) => [asc(coaches.sortOrder)],
      },
      schedules: {
        orderBy: (schedules, { asc }) => [asc(schedules.dayOfWeek), asc(schedules.startTime)],
      },
    },
  });
}

export async function createDepartment(data: typeof departments.$inferInsert) {
  await requireSuperAdmin();

  const [department] = await db.insert(departments).values(data).returning();
  return department;
}

export async function updateDepartment(
  id: string,
  data: Partial<typeof departments.$inferInsert>
) {
  await requireDepartmentAccess(id);

  const [updated] = await db
    .update(departments)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(departments.id, id))
    .returning();

  return updated;
}

export async function deleteDepartment(id: string) {
  await requireSuperAdmin();

  await db.delete(departments).where(eq(departments.id, id));
}

// ============================================================================
// DEPARTMENT DASHBOARD & MEMBERS
// ============================================================================

export async function getDepartmentDashboardStats(departmentId: string) {
  await requireDepartmentAccess(departmentId);

  const { members, duesPlans, duesPayments, duesAdjustments } = await import("@/db/schema");
  const { sql } = await import("drizzle-orm");

  const currentYear = new Date().getFullYear();

  // Get member counts
  const memberCounts = await db
    .select({
      status: members.status,
      count: sql<number>`count(*)::int`,
    })
    .from(members)
    .where(eq(members.departmentId, departmentId))
    .groupBy(members.status);

  const stats = {
    totalMembers: memberCounts.reduce((sum, row) => sum + row.count, 0),
    activeMembers: memberCounts.find((r) => r.status === "active")?.count || 0,
    inactiveMembers: memberCounts.find((r) => r.status === "inactive")?.count || 0,
    suspendedMembers: memberCounts.find((r) => r.status === "suspended")?.count || 0,
  };

  // Get current year dues plan
  const duesPlan = await db.query.duesPlans.findFirst({
    where: and(
      eq(duesPlans.departmentId, departmentId),
      eq(duesPlans.year, currentYear)
    ),
  });

  // Calculate dues stats
  let duesStats = {
    totalExpected: 0,
    totalCollected: 0,
    currency: "HTG",
    paid: 0,
    partial: 0,
    unpaid: 0,
    overdue: 0,
    exempt: 0,
  };

  if (duesPlan) {
    // Get all active members
    const activeMembers = await db.query.members.findMany({
      where: and(
        eq(members.departmentId, departmentId),
        eq(members.status, "active")
      ),
    });

    // Get adjustments and payments for this year
    const [adjustments, payments] = await Promise.all([
      db.query.duesAdjustments.findMany({
        where: eq(duesAdjustments.duesPlanId, duesPlan.id),
      }),
      db.query.duesPayments.findMany({
        where: and(
          eq(duesPayments.duesPlanId, duesPlan.id),
          eq(duesPayments.isVoid, false)
        ),
      }),
    ]);

    // Build maps
    const adjustmentMap = new Map(
      adjustments.map((a) => [a.memberId, a])
    );
    const paymentsMap = new Map<string, number>();
    payments.forEach((p) => {
      paymentsMap.set(p.memberId, (paymentsMap.get(p.memberId) || 0) + p.amountMinor);
    });

    // Calculate for each member
    activeMembers.forEach((member) => {
      const adjustment = adjustmentMap.get(member.id);
      let expected = duesPlan.amountMinor;

      if (adjustment) {
        if (adjustment.type === "exempt") {
          duesStats.exempt++;
          return;
        } else if (adjustment.type === "discount_percent") {
          expected = Math.round(expected * (1 - adjustment.value / 100));
        } else if (adjustment.type === "discount_fixed") {
          expected = Math.max(0, expected - adjustment.value);
        }
      }

      const paid = paymentsMap.get(member.id) || 0;

      duesStats.totalExpected += expected;
      duesStats.totalCollected += paid;

      if (paid >= expected) {
        duesStats.paid++;
      } else if (paid > 0) {
        duesStats.partial++;
      } else {
        duesStats.unpaid++;
        // Overdue if past March 31st of current year
        const deadline = new Date(currentYear, 2, 31); // March 31
        if (new Date() > deadline) {
          duesStats.overdue++;
        }
      }
    });

    duesStats.currency = duesPlan.currency;
  }

  return {
    ...stats,
    currentYearDues: duesStats,
    upcomingEvents: [], // TODO: Add when events table is implemented
  };
}

export async function getCurrentYearDuesPlan(departmentId: string) {
  await requireDepartmentAccess(departmentId);

  const { duesPlans } = await import("@/db/schema");
  const currentYear = new Date().getFullYear();

  return await db.query.duesPlans.findFirst({
    where: and(
      eq(duesPlans.departmentId, departmentId),
      eq(duesPlans.year, currentYear)
    ),
  });
}

export async function getDepartmentMembers(departmentId: string) {
  await requireDepartmentAccess(departmentId);

  const { members, duesPlans, duesPayments, duesAdjustments } = await import("@/db/schema");
  const { sql } = await import("drizzle-orm");
  const currentYear = new Date().getFullYear();

  // Get all members
  const allMembers = await db.query.members.findMany({
    where: eq(members.departmentId, departmentId),
    orderBy: (members, { desc }) => [desc(members.createdAt)],
  });

  // Get current year dues plan
  const duesPlan = await db.query.duesPlans.findFirst({
    where: and(
      eq(duesPlans.departmentId, departmentId),
      eq(duesPlans.year, currentYear)
    ),
  });

  if (!duesPlan) {
    return allMembers.map((m) => ({ ...m, duesStatus: undefined }));
  }

  // Get adjustments and payments
  const [adjustments, payments] = await Promise.all([
    db.query.duesAdjustments.findMany({
      where: eq(duesAdjustments.duesPlanId, duesPlan.id),
    }),
    db.query.duesPayments.findMany({
      where: and(
        eq(duesPayments.duesPlanId, duesPlan.id),
        eq(duesPayments.isVoid, false)
      ),
    }),
  ]);

  const adjustmentMap = new Map(adjustments.map((a) => [a.memberId, a]));
  const paymentsMap = new Map<string, number>();
  payments.forEach((p) => {
    paymentsMap.set(p.memberId, (paymentsMap.get(p.memberId) || 0) + p.amountMinor);
  });

  // Calculate dues status for each member
  return allMembers.map((member) => {
    if (member.status !== "active") {
      return { ...member, duesStatus: undefined };
    }

    const adjustment = adjustmentMap.get(member.id);
    let expected = duesPlan.amountMinor;

    if (adjustment?.type === "exempt") {
      return {
        ...member,
        duesStatus: {
          status: "exempt" as const,
          amountPaid: 0,
          amountDue: 0,
        },
      };
    }

    if (adjustment?.type === "discount_percent") {
      expected = Math.round(expected * (1 - adjustment.value / 100));
    } else if (adjustment?.type === "discount_fixed") {
      expected = Math.max(0, expected - adjustment.value);
    }

    const paid = paymentsMap.get(member.id) || 0;
    const deadline = new Date(currentYear, 2, 31); // March 31
    const isOverdue = new Date() > deadline;

    let status: "paid" | "partial" | "unpaid" | "overdue" = "unpaid";
    if (paid >= expected) {
      status = "paid";
    } else if (paid > 0) {
      status = "partial";
    } else if (isOverdue) {
      status = "overdue";
    }

    return {
      ...member,
      duesStatus: {
        status,
        amountPaid: paid,
        amountDue: expected,
      },
    };
  });
}

export async function getDepartmentSchedules(departmentId: string) {
  await requireDepartmentAccess(departmentId);

  return await db.query.departmentSchedules.findMany({
    where: eq(departmentSchedules.departmentId, departmentId),
    orderBy: (schedules, { asc }) => [
      asc(schedules.dayOfWeek),
      asc(schedules.startTime),
    ],
  });
}
