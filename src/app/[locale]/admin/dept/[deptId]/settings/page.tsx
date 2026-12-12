import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { canAccessDepartment } from "@/lib/auth/permissions";
import { getDepartmentById } from "@/lib/dal/departments";
import DepartmentSettingsClient from "./DepartmentSettingsClient";

interface PageProps {
  params: Promise<{
    locale: string;
    deptId: string;
  }>;
}

export default async function DepartmentSettingsPage({ params }: PageProps) {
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

  // Get department
  const department = await getDepartmentById(deptId);

  if (!department) {
    redirect(`/${locale}/admin`);
  }

  return (
    <DepartmentSettingsClient
      department={department}
      locale={locale}
    />
  );
}
