import { getDepartments } from "@/lib/dal/departments";
import DepartmentsClient from "./DepartmentsClient";

export default async function DepartmentsPage() {
  const departments = await getDepartments();

  return <DepartmentsClient initialDepartments={departments} />;
}
