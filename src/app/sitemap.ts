import { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gymnase-champ-de-mars.com";
const LOCALES = ["fr", "ht", "en"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // During build without database, return static pages only
  let departmentSlugs: string[] = [];
  let projectSlugs: string[] = [];
  let newsSlugs: string[] = [];
  let eventSlugs: string[] = [];

  try {
    const { getPublicDepartmentSlugs } = await import("@/lib/dal/departments");
    const { getPublicProjectSlugs } = await import("@/lib/dal/projects");
    const { getPublicPostSlugs } = await import("@/lib/dal/posts");

    [departmentSlugs, projectSlugs, newsSlugs, eventSlugs] = await Promise.all([
      getPublicDepartmentSlugs(),
      getPublicProjectSlugs(),
      getPublicPostSlugs("news"),
      getPublicPostSlugs("event"),
    ]);
  } catch (error) {
    console.warn("Database not available during build, using static sitemap only");
  }

  const staticPages = [
    "",
    "/histoire",
    "/sports",
    "/projets",
    "/galerie",
    "/actualites",
    "/evenements",
    "/soutenir",
    "/visiter",
  ];

  const urls: MetadataRoute.Sitemap = [];

  // Static pages (all locales)
  for (const page of staticPages) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}${page}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "daily" : "weekly",
        priority: page === "" ? 1.0 : 0.8,
        alternates: {
          languages: Object.fromEntries(
            LOCALES.map((loc) => [loc, `${SITE_URL}/${loc}${page}`])
          ),
        },
      });
    }
  }

  // Department pages
  for (const slug of departmentSlugs) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}/sports/${slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            LOCALES.map((loc) => [loc, `${SITE_URL}/${loc}/sports/${slug}`])
          ),
        },
      });
    }
  }

  // Project pages
  for (const slug of projectSlugs) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}/projets/${slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            LOCALES.map((loc) => [loc, `${SITE_URL}/${loc}/projets/${slug}`])
          ),
        },
      });
    }
  }

  // News pages
  for (const slug of newsSlugs) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}/actualites/${slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            LOCALES.map((loc) => [loc, `${SITE_URL}/${loc}/actualites/${slug}`])
          ),
        },
      });
    }
  }

  // Event pages
  for (const slug of eventSlugs) {
    for (const locale of LOCALES) {
      urls.push({
        url: `${SITE_URL}/${locale}/evenements/${slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            LOCALES.map((loc) => [loc, `${SITE_URL}/${loc}/evenements/${slug}`])
          ),
        },
      });
    }
  }

  return urls;
}
