import { db } from "@/db";
import { members, duesPayments, duesPlans } from "@/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireDepartmentAccess } from "@/lib/auth/permissions";

// ============================================================================
// ADMIN ACCESS ONLY (members data is ALWAYS private)
// ============================================================================

export async function getMembersByDepartment(departmentId: string) {
  await requireDepartmentAccess(departmentId);

  return await db.query.members.findMany({
    where: eq(members.departmentId, departmentId),
    orderBy: (members, { asc }) => [asc(members.lastName), asc(members.firstName)],
  });
}

export async function getMemberById(id: string) {
  const member = await db.query.members.findFirst({
    where: eq(members.id, id),
  });

  if (!member) {
    throw new Error("Member not found");
  }

  await requireDepartmentAccess(member.departmentId);

  return member;
}

export async function createMember(data: typeof members.$inferInsert) {
  await requireDepartmentAccess(data.departmentId);

  // Generate member code if not provided
  if (!data.memberCode) {
    const deptCode = await getDepartmentCode(data.departmentId);
    const year = new Date().getFullYear();
    const nextNumber = await getNextMemberNumber(data.departmentId, year);
    data.memberCode = `${deptCode}-${year}-${String(nextNumber).padStart(4, "0")}`;
  }

  const [member] = await db.insert(members).values(data).returning();
  return member;
}

export async function updateMember(
  id: string,
  data: Partial<typeof members.$inferInsert>
) {
  const member = await getMemberById(id);
  await requireDepartmentAccess(member.departmentId);

  const [updated] = await db
    .update(members)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(members.id, id))
    .returning();

  return updated;
}

export async function deleteMember(id: string) {
  const member = await getMemberById(id);
  await requireDepartmentAccess(member.departmentId);

  await db.delete(members).where(eq(members.id, id));
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function getDepartmentCode(departmentId: string): Promise<string> {
  const dept = await db.query.departments.findFirst({
    where: eq(members.departmentId, departmentId),
  });

  if (!dept) {
    throw new Error("Department not found");
  }

  // Extract first 3 letters of slug in uppercase
  return dept.slug.substring(0, 3).toUpperCase();
}

async function getNextMemberNumber(
  departmentId: string,
  year: number
): Promise<number> {
  const pattern = `%-${year}-%`;

  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(members)
    .where(
      and(
        eq(members.departmentId, departmentId),
        sql`${members.memberCode} LIKE ${pattern}`
      )
    );

  return (result[0]?.count || 0) + 1;
}

export async function getMemberPaymentHistory(memberId: string) {
  const member = await getMemberById(memberId);
  await requireDepartmentAccess(member.departmentId);

  return await db.query.duesPayments.findMany({
    where: and(
      eq(duesPayments.memberId, memberId),
      eq(duesPayments.isVoid, false)
    ),
    orderBy: desc(duesPayments.paidOn),
    with: {
      duesPlan: true,
    },
  });
}
