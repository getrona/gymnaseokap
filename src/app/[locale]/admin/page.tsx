import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/${locale}/admin/login`);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-chalk mb-8">Tableau de bord</h1>
      <div className="bg-court rounded-2xl border border-line p-8">
        <p className="text-chalk/60">
          Dashboard en cours de construction...
        </p>
      </div>
    </div>
  );
}
