import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";
import { getDepartmentById, getDepartmentSchedules } from "@/lib/dal/departments";
import SchedulesClient from "./SchedulesClient";

interface PageProps {
  params: Promise<{
    locale: string;
    deptId: string;
  }>;
}

export default async function SchedulesPage({ params }: PageProps) {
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

  // Get department and schedules
  const [department, schedules] = await Promise.all([
    getDepartmentById(deptId),
    getDepartmentSchedules(deptId),
  ]);

  if (!department) {
    redirect(`/${locale}/admin`);
  }

  return (
    <SchedulesClient
      department={department}
      initialSchedules={schedules}
      locale={locale}
    />
  );
}
