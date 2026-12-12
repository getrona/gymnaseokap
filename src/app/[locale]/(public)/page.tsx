import { getTranslations } from "next-intl/server";
import { unstable_cache } from "next/cache";
import { getPublicDepartments } from "@/lib/dal/departments";
import { getPublicProjects, getFeaturedProject } from "@/lib/dal/projects";
import { getPublicPosts, getPublicUpcomingEvents } from "@/lib/dal/posts";
import { getSiteSettings } from "@/lib/dal/settings";
import { getPublicPartners } from "@/lib/dal/partners";
import { HeroSection } from "@/components/home/HeroSection";
import { LightsOnSection } from "@/components/home/LightsOnSection";
import { StatsSection } from "@/components/home/StatsSection";
import { SportsSection } from "@/components/home/SportsSection";
import { StorySection } from "@/components/home/StorySection";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { HowToHelpSection } from "@/components/home/HowToHelpSection";
import { NewsEventsSection } from "@/components/home/NewsEventsSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";

// Cache data fetching functions with revalidation tags
const getCachedDepartments = unstable_cache(
  async () => getPublicDepartments(),
  ["public-departments"],
  { revalidate: 3600, tags: ["departments"] }
);

const getCachedFeaturedProject = unstable_cache(
  async () => getFeaturedProject(),
  ["featured-project"],
  { revalidate: 600, tags: ["projects"] }
);

const getCachedNews = unstable_cache(
  async () => getPublicPosts("news", 3),
  ["latest-news"],
  { revalidate: 300, tags: ["posts"] }
);

const getCachedEvents = unstable_cache(
  async () => getPublicUpcomingEvents(3),
  ["upcoming-events"],
  { revalidate: 300, tags: ["posts"] }
);

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ["site-settings"],
  { revalidate: 3600, tags: ["settings"] }
);

const getCachedPartners = unstable_cache(
  async () => getPublicPartners(),
  ["partners"],
  { revalidate: 3600, tags: ["partners"] }
);

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("home");

  // Fetch all data in parallel
  const [
    departments,
    featuredProject,
    news,
    events,
    settings,
    partners,
  ] = await Promise.all([
    getCachedDepartments(),
    getCachedFeaturedProject(),
    getCachedNews(),
    getCachedEvents(),
    getCachedSettings(),
    getCachedPartners(),
  ]);

  return (
    <>
      {/* Hero Section */}
      <HeroSection
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        supportCta={t("hero.supportCta")}
        discoverCta={t("hero.discoverCta")}
      />

      {/* Lights On Section */}
      {featuredProject && (
        <LightsOnSection
          title={t("lightsOn.title")}
          description={t("lightsOn.description")}
          goalMinor={featuredProject.goalMinor}
          raisedMinor={featuredProject.raisedMinor}
          currency={featuredProject.currency}
          ctaText={t("lightsOn.cta")}
        />
      )}

      {/* Stats Section */}
      <StatsSection
        yearsServing={settings.yearsServing}
        sportsCount={settings.sportsCount}
        athletesCount={settings.athletesCount}
        volunteersCount={settings.volunteersCount}
      />

      {/* Sports Section */}
      <SportsSection
        sports={departments}
        locale={locale}
        eyebrow={t("sports.eyebrow")}
        title={t("sports.title")}
        subtitle={t("sports.subtitle")}
      />

      {/* Story Section */}
      <StorySection
        eyebrow={t("story.eyebrow")}
        title={t("story.title")}
        excerpt={t("story.excerpt")}
        ctaText={t("story.cta")}
      />

      {/* Projects Section */}
      {featuredProject && (
        <ProjectsSection
          projects={[featuredProject]}
          locale={locale}
          eyebrow={t("projects.eyebrow")}
          title={t("projects.title")}
          subtitle={t("projects.subtitle")}
          viewAllText={t("projects.viewAll")}
        />
      )}

      {/* How to Help Section */}
      <HowToHelpSection
        eyebrow={t("howToHelp.eyebrow")}
        title={t("howToHelp.title")}
        subtitle={t("howToHelp.subtitle")}
        donate={{
          title: t("howToHelp.donate.title"),
          description: t("howToHelp.donate.description"),
        }}
        equipment={{
          title: t("howToHelp.equipment.title"),
          description: t("howToHelp.equipment.description"),
        }}
        volunteer={{
          title: t("howToHelp.volunteer.title"),
          description: t("howToHelp.volunteer.description"),
        }}
        partner={{
          title: t("howToHelp.partner.title"),
          description: t("howToHelp.partner.description"),
        }}
      />

      {/* News & Events Section */}
      <NewsEventsSection
        news={news}
        events={events}
        locale={locale}
        newsEyebrow={t("news.eyebrow")}
        newsTitle={t("news.title")}
        eventsEyebrow={t("events.eyebrow")}
        eventsTitle={t("events.title")}
        viewAllNews={t("news.viewAll")}
        viewAllEvents={t("events.viewAll")}
      />

      {/* Partners Section */}
      <PartnersSection partners={partners} title={t("partners.title")} />

      {/* Closing CTA Section */}
      <ClosingCtaSection
        title={t("closingCta.title")}
        description={t("closingCta.description")}
        primaryCta={t("closingCta.primaryCta")}
        secondaryCta={t("closingCta.secondaryCta")}
      />
    </>
  );
}

// Enable ISR with 1-hour revalidation
export const revalidate = 3600;
