import { redirect } from "next/navigation";

export default async function ProjetLumiereRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/projets/projet-lumiere`);
}
