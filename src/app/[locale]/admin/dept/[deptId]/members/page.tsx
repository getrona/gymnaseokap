import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";
import {
  getDepartmentById,
  getDepartmentMembers,
  getCurrentYearDuesPlan,
} from "@/lib/dal/departments";
import MembersClient from "./MembersClient";

interface PageProps {
  params: Promise<{
    locale: string;
    deptId: string;
  }>;
}

export default async function MembersPage({ params }: PageProps) {
  const { locale, deptId } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  // Check access
  const hasAccess = await canAccessDepartment(deptId);
  if (!hasAccess) {
    redirect(`/${locale}/admin`);
  }

  // Get department, members, and dues plan
  const [department, members, duesPlan] = await Promise.all([
    getDepartmentById(deptId),
    getDepartmentMembers(deptId),
    getCurrentYearDuesPlan(deptId),
  ]);

  if (!department) {
    redirect(`/${locale}/admin`);
  }

  return (
    <MembersClient
      department={department}
      initialMembers={members}
      duesPlan={duesPlan || null}
      locale={locale}
      userRole={session.user.role}
    />
  );
}
