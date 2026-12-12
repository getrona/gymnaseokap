import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getPublicDepartments } from "@/lib/dal/departments";
import SportsGrid from "@/components/sports/SportsGrid";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

export const revalidate = 3600;

const getCachedDepartments = unstable_cache(
  async () => getPublicDepartments(),
  ["public-departments"],
  { tags: ["departments"], revalidate: 3600 }
);

export default async function SportsPage() {
  const t = await getTranslations("sports");
  const departments = await getCachedDepartments();

  return (
    <main className="min-h-screen bg-night">
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 bg-gradient-to-b from-night via-court to-night">
        <Container>
          <SectionHeading
            eyebrow={t("hero.eyebrow")}
            title={t("hero.title")}
            subtitle={t("hero.subtitle")}
            align="center"
            theme="dark"
          />
        </Container>
      </section>

      {/* Sports Grid with Filters */}
      <section className="py-16 md:py-24">
        <Container>
          <SportsGrid departments={departments} />
        </Container>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sports" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}
