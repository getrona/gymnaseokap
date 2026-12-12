import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getPublicGalleryMedia, getPublicGalleryAlbums } from "@/lib/dal/media";
import { getPublicDepartments } from "@/lib/dal/departments";
import { getPublicProjects } from "@/lib/dal/projects";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryFilters from "@/components/gallery/GalleryFilters";

export const revalidate = 3600;

const getCachedGalleryMedia = unstable_cache(
  async (params: Parameters<typeof getPublicGalleryMedia>[0]) =>
    getPublicGalleryMedia(params),
  ["gallery-media"],
  { tags: ["media"], revalidate: 3600 }
);

const getCachedAlbums = unstable_cache(
  async () => getPublicGalleryAlbums(),
  ["gallery-albums"],
  { tags: ["media"], revalidate: 3600 }
);

const getCachedDepartments = unstable_cache(
  async () => getPublicDepartments(),
  ["departments-for-gallery"],
  { tags: ["departments"], revalidate: 3600 }
);

const getCachedProjects = unstable_cache(
  async () => getPublicProjects(),
  ["projects-for-gallery"],
  { tags: ["projects"], revalidate: 3600 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gallery" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function GaleriePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    album?: string;
    department?: string;
    project?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const { album, department, project, page } = await searchParams;
  const t = await getTranslations("gallery");

  const currentPage = page ? parseInt(page, 10) : 1;
  const itemsPerPage = 24;
  const offset = (currentPage - 1) * itemsPerPage;

  const [media, albums, departments, projects] = await Promise.all([
    getCachedGalleryMedia({
      limit: itemsPerPage + 1, // +1 to check if there's more
      offset,
      album,
      departmentId: department,
      projectId: project,
    }),
    getCachedAlbums(),
    getCachedDepartments(),
    getCachedProjects(),
  ]);

  const hasMore = media.length > itemsPerPage;
  const displayMedia = hasMore ? media.slice(0, itemsPerPage) : media;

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

      {/* Filters */}
      <section className="py-8 bg-court border-b border-line sticky top-0 z-30">
        <Container>
          <GalleryFilters
            albums={albums}
            departments={departments}
            projects={projects}
            locale={locale}
            currentAlbum={album}
            currentDepartment={department}
            currentProject={project}
          />
        </Container>
      </section>

      {/* Gallery Grid */}
      <section className="py-16 md:py-24">
        <Container>
          {displayMedia.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-chalk/60 text-lg">{t("noMedia")}</p>
            </div>
          ) : (
            <>
              <GalleryGrid media={displayMedia} locale={locale} />

              {/* Pagination */}
              {(currentPage > 1 || hasMore) && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  {currentPage > 1 && (
                    <a
                      href={`?${new URLSearchParams({
                        ...(album && { album }),
                        ...(department && { department }),
                        ...(project && { project }),
                        page: String(currentPage - 1),
                      })}`}
                      className="px-6 py-3 bg-court border border-line rounded-lg text-chalk hover:border-gold transition-colors"
                    >
                      {t("previous")}
                    </a>
                  )}
                  <span className="text-chalk/60">
                    {t("pageNumber", { page: currentPage })}
                  </span>
                  {hasMore && (
                    <a
                      href={`?${new URLSearchParams({
                        ...(album && { album }),
                        ...(department && { department }),
                        ...(project && { project }),
                        page: String(currentPage + 1),
                      })}`}
                      className="px-6 py-3 bg-gold text-night rounded-lg font-semibold hover:bg-gold/90 transition-colors"
                    >
                      {t("viewMore")}
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </Container>
      </section>
    </main>
  );
}
