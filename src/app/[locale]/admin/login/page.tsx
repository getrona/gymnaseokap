import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LoginForm from "@/components/admin/auth/LoginForm";
import Container from "@/components/ui/Container";

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  // If already logged in, redirect to admin home
  if (session) {
    redirect(`/${locale}/admin`);
  }

  return (
    <div className="min-h-screen bg-night flex items-center justify-center p-4">
      <Container>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-chalk mb-2 font-barlow uppercase">
              Administration
            </h1>
            <p className="text-chalk/60">
              Gymnase du Champ de Mars
            </p>
          </div>

          <div className="bg-court rounded-2xl border border-line p-8">
            <LoginForm locale={locale} />
          </div>
        </div>
      </Container>
    </div>
  );
}
