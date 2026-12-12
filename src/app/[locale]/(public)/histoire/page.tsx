import { getTranslations } from "next-intl/server";
import { unstable_cache } from "next/cache";
import { getPublicTimelineEvents } from "@/lib/dal/timeline";
import { getPublicTestimonials } from "@/lib/dal/testimonials";
import { getPublicTeamMembers } from "@/lib/dal/team";
import { HistoryHero } from "@/components/history/HistoryHero";
import { IntroSection } from "@/components/history/IntroSection";
import { Timeline } from "@/components/history/Timeline";
import { TestimonialsSection } from "@/components/history/TestimonialsSection";
import { TeamSection } from "@/components/history/TeamSection";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";

// Cache data fetching functions with revalidation tags
const getCachedTimelineEvents = unstable_cache(
  async () => getPublicTimelineEvents(),
  ["timeline-events"],
  { revalidate: 3600, tags: ["timeline"] }
);

const getCachedTestimonials = unstable_cache(
  async () => getPublicTestimonials(),
  ["public-testimonials"],
  { revalidate: 3600, tags: ["testimonials"] }
);

const getCachedTeamMembers = unstable_cache(
  async () => getPublicTeamMembers(),
  ["team-members"],
  { revalidate: 3600, tags: ["team"] }
);

export default async function HistoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("history");

  // Fetch all data in parallel
  const [timelineEvents, testimonials, teamMembers] = await Promise.all([
    getCachedTimelineEvents(),
    getCachedTestimonials(),
    getCachedTeamMembers(),
  ]);

  return (
    <>
      {/* Hero Section */}
      <HistoryHero title={t("hero.title")} />

      {/* Intro Section */}
      <IntroSection content={t("intro")} />

      {/* Timeline Section */}
      <Timeline
        events={timelineEvents}
        locale={locale}
        title={t("timeline.title")}
      />

      {/* Testimonials Section */}
      <TestimonialsSection
        testimonials={testimonials}
        locale={locale}
        title={t("testimonials.title")}
      />

      {/* Team Section */}
      <TeamSection
        teamMembers={teamMembers}
        locale={locale}
        title={t("team.title")}
        subtitle={t("team.subtitle")}
      />

      {/* Closing CTA */}
      <section className="py-24 bg-gradient-to-b from-court to-night">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl md:text-5xl font-display font-bold uppercase mb-6">
              {t("closingCta.title")}
            </h2>
            <p className="text-lg text-chalk/80 mb-10">
              {t("closingCta.description")}
            </p>
            <Link href="/projets/projet-lumiere">
              <Button size="lg">{t("closingCta.cta")}</Button>
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}

// Enable ISR with 1-hour revalidation
export const revalidate = 3600;
