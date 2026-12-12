import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/admin/layout/AdminSidebar";
import AdminHeader from "@/components/admin/layout/AdminHeader";
import { ToastProvider } from "@/components/admin/ui/ToastProvider";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  // Check if password change is required
  if (session.user.mustChangePassword) {
    redirect(`/${locale}/admin/change-password`);
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-night">
        <AdminSidebar locale={locale} user={session.user} />
        <div className="lg:pl-64">
          <AdminHeader locale={locale} user={session.user} />
          <main className="p-4 md:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
