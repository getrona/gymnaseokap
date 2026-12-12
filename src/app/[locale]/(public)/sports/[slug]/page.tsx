import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  getPublicDepartmentBySlug,
  getPublicDepartments,
  getPublicDepartmentSlugs,
} from "@/lib/dal/departments";
import { getPublicDepartmentEvents } from "@/lib/dal/posts";
import { getPublicMediaForDepartment } from "@/lib/dal/media";
import DepartmentHero from "@/components/sports/DepartmentHero";
import DepartmentQuickFacts from "@/components/sports/DepartmentQuickFacts";
import DepartmentSchedule from "@/components/sports/DepartmentSchedule";
import DepartmentAbout from "@/components/sports/DepartmentAbout";
import DepartmentCoaches from "@/components/sports/DepartmentCoaches";
import DepartmentGallery from "@/components/sports/DepartmentGallery";
import DepartmentEvents from "@/components/sports/DepartmentEvents";
import DepartmentJoin from "@/components/sports/DepartmentJoin";
import DepartmentNavigation from "@/components/sports/DepartmentNavigation";

export const revalidate = 3600;

const getCachedDepartment = (slug: string) =>
  unstable_cache(
    async () => getPublicDepartmentBySlug(slug),
    [`department-${slug}`],
    { tags: ["departments", `department-${slug}`], revalidate: 3600 }
  )();

const getCachedDepartmentEvents = (departmentId: string) =>
  unstable_cache(
    async () => getPublicDepartmentEvents(departmentId, 3),
    [`department-events-${departmentId}`],
    { tags: ["posts", `department-${departmentId}`], revalidate: 3600 }
  )();

const getCachedDepartmentMedia = (departmentId: string) =>
  unstable_cache(
    async () => getPublicMediaForDepartment(departmentId, 12),
    [`department-media-${departmentId}`],
    { tags: ["media", `department-${departmentId}`], revalidate: 3600 }
  )();

interface DepartmentPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const { locale, slug } = await params;
  const department = await getCachedDepartment(slug);

  if (!department) {
    notFound();
  }

  const [events, media, allDepartments] = await Promise.all([
    getCachedDepartmentEvents(department.id),
    getCachedDepartmentMedia(department.id),
    getPublicDepartments(),
  ]);

  const t = await getTranslations("departmentPage");

  return (
    <main className="min-h-screen bg-night">
      <DepartmentHero department={department} locale={locale} />

      <DepartmentQuickFacts
        department={department}
        locale={locale}
        translations={t}
      />

      {department.schedules && department.schedules.length > 0 && (
        <DepartmentSchedule
          schedules={department.schedules}
          locale={locale}
          translations={t}
        />
      )}

      {department.description && (
        <DepartmentAbout department={department} locale={locale} />
      )}

      {department.coaches && department.coaches.length > 0 && (
        <DepartmentCoaches coaches={department.coaches} locale={locale} />
      )}

      {media.length > 0 && (
        <DepartmentGallery media={media} translations={t} />
      )}

      {events.length > 0 && (
        <DepartmentEvents
          events={events}
          locale={locale}
          translations={t}
        />
      )}

      <DepartmentJoin
        department={department}
        locale={locale}
        translations={t}
      />

      <DepartmentNavigation
        currentSlug={slug}
        allDepartments={allDepartments}
        locale={locale}
        translations={t}
      />
    </main>
  );
}

export async function generateStaticParams() {
  try {
    const slugs = await getPublicDepartmentSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch (error) {
    // During build without database, return empty array
    console.warn("Could not generate static params for departments:", error);
    return [];
  }
}

export async function generateMetadata({ params }: DepartmentPageProps) {
  const { locale, slug } = await params;
  const department = await getCachedDepartment(slug);

  if (!department) {
    return {};
  }

  const name = department.name[locale as "fr" | "ht" | "en"] || department.name.fr;
  const description =
    department.shortDescription[locale as "fr" | "ht" | "en"] ||
    department.shortDescription.fr;

  return {
    title: name,
    description,
  };
}
