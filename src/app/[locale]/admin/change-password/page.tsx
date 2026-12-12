import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import ChangePasswordForm from "@/components/admin/auth/ChangePasswordForm";

export default async function ChangePasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  // If password change is NOT required, redirect to dashboard
  if (!session.user.mustChangePassword) {
    redirect(`/${locale}/admin`);
  }

  return (
    <div className="min-h-screen bg-night flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-court rounded-2xl border border-line p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/20 mb-4">
              <span className="text-2xl">🔐</span>
            </div>
            <h1 className="text-2xl font-bold text-chalk mb-2">
              Changement de mot de passe requis
            </h1>
            <p className="text-chalk/60 text-sm">
              Pour votre sécurité, veuillez définir un nouveau mot de passe
            </p>
          </div>

          {/* Form */}
          <ChangePasswordForm locale={locale} userId={session.user.id} />
        </div>
      </div>
    </div>
  );
}
