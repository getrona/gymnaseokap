import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  getPublicProjectBySlug,
  getPublicProjectSlugs,
} from "@/lib/dal/projects";
import ProjectHero from "@/components/projects/ProjectHero";
import ProjectProblem from "@/components/projects/ProjectProblem";
import ProjectSolution from "@/components/projects/ProjectSolution";
import ProjectNeeds from "@/components/projects/ProjectNeeds";
import ProjectPhases from "@/components/projects/ProjectPhases";
import ProjectTransparency from "@/components/projects/ProjectTransparency";
import ProjectSupporters from "@/components/projects/ProjectSupporters";
import ProjectShare from "@/components/projects/ProjectShare";
import ProjectStickyBar from "@/components/projects/ProjectStickyBar";

export const revalidate = 3600;

const getCachedProject = (slug: string) =>
  unstable_cache(
    async () => getPublicProjectBySlug(slug),
    [`project-${slug}`],
    { tags: ["projects", `project-${slug}`], revalidate: 3600 }
  )();

interface ProjectPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  const project = await getCachedProject(slug);

  if (!project) {
    notFound();
  }

  const t = await getTranslations("projectPage");

  return (
    <main className="min-h-screen bg-night">
      <ProjectHero project={project} locale={locale} translations={t} />

      {slug === "projet-lumiere" && (
        <>
          <ProjectProblem locale={locale} translations={t} />
          <ProjectSolution locale={locale} translations={t} />
        </>
      )}

      {project.needs && project.needs.length > 0 && (
        <ProjectNeeds
          needs={project.needs}
          locale={locale}
          translations={t}
          projectSlug={slug}
        />
      )}

      {project.phases && project.phases.length > 0 && (
        <ProjectPhases phases={project.phases} locale={locale} translations={t} />
      )}

      {((project.updates && project.updates.length > 0) ||
        (project.expenses && project.expenses.length > 0)) && (
        <ProjectTransparency
          updates={project.updates || []}
          expenses={project.expenses || []}
          locale={locale}
          translations={t}
        />
      )}

      {project.pledges && project.pledges.length > 0 && (
        <ProjectSupporters
          pledges={project.pledges}
          locale={locale}
          translations={t}
        />
      )}

      <ProjectShare
        project={project}
        locale={locale}
        translations={t}
        url={`${process.env.NEXT_PUBLIC_SITE_URL}/${locale}/projets/${slug}`}
      />

      <ProjectStickyBar
        projectTitle={project.title}
        locale={locale}
        translations={t}
      />
    </main>
  );
}

export async function generateStaticParams() {
  try {
    const slugs = await getPublicProjectSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch (error) {
    console.warn("Could not generate static params for projects:", error);
    return [];
  }
}

export async function generateMetadata({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  const project = await getCachedProject(slug);

  if (!project) {
    return {};
  }

  const title = project.title[locale as "fr" | "ht" | "en"] || project.title.fr;
  const description =
    project.summary[locale as "fr" | "ht" | "en"] || project.summary.fr;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: project.coverImage
        ? [{ url: project.coverImage }]
        : [`/${locale}/projets/${slug}/og`],
    },
  };
}
