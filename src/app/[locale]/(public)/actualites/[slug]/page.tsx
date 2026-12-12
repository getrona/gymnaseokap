import { notFound } from "next/navigation";
import { unstable_cache } from "next/cache";
import { getTranslations } from "next-intl/server";
import { getPublicPostBySlug, getRelatedPosts } from "@/lib/dal/posts";
import Container from "@/components/ui/Container";
import { formatDate } from "@/lib/utils";
import { Calendar } from "lucide-react";
import ReactMarkdown from "react-markdown";
import ShareButtons from "@/components/news/ShareButtons";
import RelatedPosts from "@/components/news/RelatedPosts";
import Link from "next/link";

export const revalidate = 3600;

const getCachedPost = unstable_cache(
  async (slug: string) => getPublicPostBySlug(slug),
  ["post-by-slug"],
  { tags: ["posts"], revalidate: 3600 }
);

const getCachedRelatedPosts = unstable_cache(
  async (
    slug: string,
    type: "news" | "event",
    departmentId: string | null
  ) => getRelatedPosts(slug, type, departmentId),
  ["related-posts"],
  { tags: ["posts"], revalidate: 3600 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await getCachedPost(slug);

  if (!post || post.type !== "news") {
    return {
      title: "Article non trouvé",
    };
  }

  const loc = locale as "fr" | "ht" | "en";

  return {
    title: `${post.title[loc] || post.title.fr} | Actualités`,
    description: post.excerpt?.[loc] || post.excerpt?.fr || "",
    openGraph: {
      title: post.title[loc] || post.title.fr,
      description: post.excerpt?.[loc] || post.excerpt?.fr || "",
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = await getCachedPost(slug);

  if (!post || post.type !== "news") {
    notFound();
  }

  const loc = locale as "fr" | "ht" | "en";
  const t = await getTranslations("news");

  const relatedPosts = await getCachedRelatedPosts(
    slug,
    "news",
    post.departmentId
  );

  return (
    <main className="min-h-screen bg-night">
      {/* Cover Image */}
      {post.coverImage && (
        <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <img
            src={post.coverImage}
            alt={post.title[loc] || post.title.fr}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-transparent" />
        </section>
      )}

      {/* Article */}
      <section className="py-16 md:py-24">
        <Container>
          <article className="max-w-3xl mx-auto">
            {/* Meta */}
            <div className="flex items-center gap-2 text-chalk/60 text-sm mb-6">
              <Calendar className="w-4 h-4" />
              <time>
                {formatDate(post.publishedAt || new Date(), locale)}
              </time>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold text-chalk mb-8 font-barlow uppercase">
              {post.title[loc] || post.title.fr}
            </h1>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="text-xl text-chalk/80 mb-12 leading-relaxed">
                {post.excerpt[loc] || post.excerpt.fr}
              </p>
            )}

            {/* Body (Markdown) */}
            <div className="prose prose-invert prose-lg max-w-none mb-12">
              <ReactMarkdown
                components={{
                  a: ({ node, ...props }) => (
                    <a
                      {...props}
                      className="text-gold hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  ),
                  h2: ({ node, ...props }) => (
                    <h2
                      {...props}
                      className="text-3xl font-bold text-chalk mt-12 mb-6 font-barlow uppercase"
                    />
                  ),
                  h3: ({ node, ...props }) => (
                    <h3
                      {...props}
                      className="text-2xl font-bold text-chalk mt-8 mb-4 font-barlow uppercase"
                    />
                  ),
                  p: ({ node, ...props }) => (
                    <p {...props} className="text-chalk/90 mb-6 leading-relaxed" />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul {...props} className="list-disc list-inside mb-6 space-y-2 text-chalk/90" />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol {...props} className="list-decimal list-inside mb-6 space-y-2 text-chalk/90" />
                  ),
                }}
              >
                {post.body[loc] || post.body.fr}
              </ReactMarkdown>
            </div>

            {/* Share */}
            <div className="border-t border-line pt-8">
              <ShareButtons
                title={post.title[loc] || post.title.fr}
                locale={locale}
              />
            </div>
          </article>
        </Container>
      </section>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="py-16 bg-court border-t border-line">
          <Container>
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-chalk mb-8 font-barlow uppercase">
                {t("relatedNews")}
              </h2>
              <RelatedPosts posts={relatedPosts} locale={locale} />
            </div>
          </Container>
        </section>
      )}

      {/* Back Link */}
      <section className="py-8 border-t border-line">
        <Container>
          <div className="text-center">
            <Link
              href={`/${locale}/actualites`}
              className="inline-flex items-center gap-2 text-gold hover:underline"
            >
              ← {t("backToNews")}
            </Link>
          </div>
        </Container>
      </section>
    </main>
  );
}
