import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";
import {
  getDepartmentDashboardStats,
  getDepartmentById,
} from "@/lib/dal/departments";
import DepartmentDashboard from "./DepartmentDashboard";

interface PageProps {
  params: Promise<{
    locale: string;
    deptId: string;
  }>;
}

export default async function DepartmentPage({ params }: PageProps) {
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

  // Get department and stats
  const [department, stats] = await Promise.all([
    getDepartmentById(deptId),
    getDepartmentDashboardStats(deptId),
  ]);

  if (!department) {
    redirect(`/${locale}/admin`);
  }

  return (
    <DepartmentDashboard
      department={department}
      stats={stats}
      locale={locale}
      userRole={session.user.role}
    />
  );
}
