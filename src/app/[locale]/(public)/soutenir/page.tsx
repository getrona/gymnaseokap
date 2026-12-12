import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getSiteSettings } from "@/lib/dal/settings";
import { getPublicFaqs } from "@/lib/dal/faqs";
import { getFeaturedProject } from "@/lib/dal/projects";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import DonationMethods from "@/components/support/DonationMethods";
import MaterialPledgeForm from "@/components/support/MaterialPledgeForm";
import VolunteerForm from "@/components/support/VolunteerForm";
import PartnershipSection from "@/components/support/PartnershipSection";
import FaqAccordion from "@/components/support/FaqAccordion";

export const revalidate = 3600;

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ["site-settings"],
  { tags: ["settings"], revalidate: 3600 }
);

const getCachedFaqs = unstable_cache(
  async () => getPublicFaqs(),
  ["public-faqs"],
  { tags: ["faqs"], revalidate: 3600 }
);

const getCachedFeaturedProject = unstable_cache(
  async () => getFeaturedProject(),
  ["featured-project-support"],
  { tags: ["projects"], revalidate: 3600 }
);

export default async function SupportPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ need?: string; project?: string }>;
}) {
  const { locale } = await params;
  const { need, project } = await searchParams;
  const t = await getTranslations("support");

  const [settings, faqs, featuredProject] = await Promise.all([
    getCachedSettings(),
    getCachedFaqs(),
    getCachedFeaturedProject(),
  ]);

  return (
    <main className="min-h-screen bg-night">
      {/* Hero */}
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

      {/* Legal Notice */}
      <section className="py-8 bg-court border-y border-line">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-chalk/70 text-sm italic">{t("legalNotice")}</p>
          </div>
        </Container>
      </section>

      {/* #donner - Donation Methods */}
      <section id="donner" className="py-16 md:py-24 bg-night scroll-mt-20">
        <Container>
          <SectionHeading
            eyebrow={t("donate.eyebrow")}
            title={t("donate.title")}
            subtitle={t("donate.subtitle")}
            align="center"
            theme="dark"
          />
          <div className="mt-12">
            <DonationMethods
              settings={settings}
              locale={locale}
              translations={t}
              featuredProject={featuredProject}
            />
          </div>
        </Container>
      </section>

      {/* #materiel - Material Pledge */}
      <section
        id="materiel"
        className="py-16 md:py-24 bg-court border-y border-line scroll-mt-20"
      >
        <Container>
          <SectionHeading
            eyebrow={t("material.eyebrow")}
            title={t("material.title")}
            subtitle={t("material.subtitle")}
            align="center"
            theme="dark"
          />
          <div className="mt-12">
            <MaterialPledgeForm
              locale={locale}
              translations={t}
              prefilledNeedId={need}
              prefilledProjectId={project}
            />
          </div>
        </Container>
      </section>

      {/* #benevolat - Volunteer */}
      <section id="benevolat" className="py-16 md:py-24 bg-night scroll-mt-20">
        <Container>
          <SectionHeading
            eyebrow={t("volunteer.eyebrow")}
            title={t("volunteer.title")}
            subtitle={t("volunteer.subtitle")}
            align="center"
            theme="dark"
          />
          <div className="mt-12">
            <VolunteerForm locale={locale} translations={t} />
          </div>
        </Container>
      </section>

      {/* #partenaires - Partnership */}
      <section
        id="partenaires"
        className="py-16 md:py-24 bg-court border-y border-line scroll-mt-20"
      >
        <Container>
          <PartnershipSection locale={locale} translations={t} />
        </Container>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="py-16 md:py-24 bg-night">
          <Container>
            <SectionHeading
              eyebrow={t("faq.eyebrow")}
              title={t("faq.title")}
              align="center"
              theme="dark"
            />
            <div className="mt-12">
              <FaqAccordion faqs={faqs} locale={locale} />
            </div>
          </Container>
        </section>
      )}
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "support" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}
