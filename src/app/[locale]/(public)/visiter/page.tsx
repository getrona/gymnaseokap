import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getSiteSettings } from "@/lib/dal/settings";
import { db } from "@/db";
import { departments } from "@/db/schema";
import { eq } from "drizzle-orm";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import LocationMap from "@/components/visit/LocationMap";
import ScheduleMatrix from "@/components/visit/ScheduleMatrix";
import GymRules from "@/components/visit/GymRules";
import ContactForm from "@/components/visit/ContactForm";
import ContactButtons from "@/components/visit/ContactButtons";
import { MapPin, Clock, Shield, MessageSquare } from "lucide-react";

export const revalidate = 3600;

const getCachedDepartments = unstable_cache(
  async () => {
    const depts = await db.query.departments.findMany({
      where: eq(departments.isPublic, true),
      with: {
        schedules: {
          orderBy: (schedules, { asc }) => [asc(schedules.dayOfWeek), asc(schedules.startTime)],
        },
      },
      orderBy: (departments, { asc }) => [asc(departments.sortOrder)],
    });
    return depts;
  },
  ["departments-with-schedules"],
  { tags: ["departments"], revalidate: 3600 }
);

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ["site-settings-visit"],
  { tags: ["settings"], revalidate: 3600 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "visit" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function VisiterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("visit");

  const [departments, settings] = await Promise.all([
    getCachedDepartments(),
    getCachedSettings(),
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

      {/* Location & Map */}
      <section className="py-16 md:py-24 border-b border-line">
        <Container>
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Info */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-gold" />
                </div>
                <h2 className="text-3xl font-bold text-chalk font-barlow uppercase">
                  {t("location.title")}
                </h2>
              </div>
              <div className="space-y-4 mb-8">
                <p className="text-chalk/80 text-lg">
                  Champ de Mars
                  <br />
                  Cap-Haïtien, Haïti
                </p>
                {settings.contactAddress && (
                  <p className="text-chalk/60">
                    {settings.contactAddress}
                  </p>
                )}
              </div>
              <ContactButtons settings={settings} locale={locale} />
            </div>

            {/* Map */}
            <div className="h-[400px] rounded-2xl overflow-hidden border border-line">
              <LocationMap />
            </div>
          </div>
        </Container>
      </section>

      {/* Schedule */}
      <section className="py-16 md:py-24 bg-court border-b border-line">
        <Container>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-gold" />
            </div>
            <h2 className="text-3xl font-bold text-chalk font-barlow uppercase">
              {t("schedule.title")}
            </h2>
          </div>
          <ScheduleMatrix departments={departments} locale={locale} />
        </Container>
      </section>

      {/* Gym Rules */}
      <section className="py-16 md:py-24 border-b border-line">
        <Container>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
              <Shield className="w-6 h-6 text-gold" />
            </div>
            <h2 className="text-3xl font-bold text-chalk font-barlow uppercase">
              {t("rules.title")}
            </h2>
          </div>
          <GymRules locale={locale} />
        </Container>
      </section>

      {/* Contact Form */}
      <section className="py-16 md:py-24 bg-court">
        <Container>
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-12 justify-center">
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-gold" />
              </div>
              <h2 className="text-3xl font-bold text-chalk font-barlow uppercase">
                {t("contact.title")}
              </h2>
            </div>
            <ContactForm locale={locale} />
          </div>
        </Container>
      </section>
    </main>
  );
}
