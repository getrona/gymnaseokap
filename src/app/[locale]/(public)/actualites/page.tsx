import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getPublicNews } from "@/lib/dal/posts";
import { getPublicDepartments } from "@/lib/dal/departments";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import NewsGrid from "@/components/news/NewsGrid";
import NewsFilters from "@/components/news/NewsFilters";
import SearchBar from "@/components/news/SearchBar";

export const revalidate = 600; // 10 minutes

const getCachedNews = unstable_cache(
  async (params: Parameters<typeof getPublicNews>[0]) => getPublicNews(params),
  ["public-news"],
  { tags: ["posts"], revalidate: 600 }
);

const getCachedDepartments = unstable_cache(
  async () => getPublicDepartments(),
  ["departments-for-news"],
  { tags: ["departments"], revalidate: 3600 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "news" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function ActualitesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    department?: string;
    search?: string;
    page?: string;
  }>;
}) {
  const { locale } = await params;
  const { department, search, page } = await searchParams;
  const t = await getTranslations("news");

  const currentPage = page ? parseInt(page, 10) : 1;
  const itemsPerPage = 12;
  const offset = (currentPage - 1) * itemsPerPage;

  const [news, departments] = await Promise.all([
    getCachedNews({
      limit: itemsPerPage + 1, // +1 to check if there's more
      offset,
      departmentId: department,
      search,
    }),
    getCachedDepartments(),
  ]);

  const hasMore = news.length > itemsPerPage;
  const displayNews = hasMore ? news.slice(0, itemsPerPage) : news;
  const featuredNews = offset === 0 && displayNews.length > 0 ? displayNews[0] : null;
  const gridNews = featuredNews ? displayNews.slice(1) : displayNews;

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

      {/* Search & Filters */}
      <section className="py-8 bg-court border-b border-line sticky top-0 z-30">
        <Container>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1 w-full">
              <SearchBar locale={locale} currentSearch={search} />
            </div>
            <NewsFilters
              departments={departments}
              locale={locale}
              currentDepartment={department}
              currentSearch={search}
            />
          </div>
        </Container>
      </section>

      {/* Content */}
      <section className="py-16 md:py-24">
        <Container>
          {displayNews.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-chalk/60 text-lg">{t("noNews")}</p>
            </div>
          ) : (
            <>
              <NewsGrid
                featuredNews={featuredNews}
                news={gridNews}
                locale={locale}
              />

              {/* Pagination */}
              {(currentPage > 1 || hasMore) && (
                <div className="mt-12 flex items-center justify-center gap-4">
                  {currentPage > 1 && (
                    <a
                      href={`?${new URLSearchParams({
                        ...(department && { department }),
                        ...(search && { search }),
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
                        ...(department && { department }),
                        ...(search && { search }),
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
