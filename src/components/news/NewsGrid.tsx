import Link from "next/link";
import type { InferSelectModel } from "drizzle-orm";
import { posts } from "@/db/schema";
import { formatDate } from "@/lib/utils";
import { Calendar } from "lucide-react";

type Post = InferSelectModel<typeof posts>;

interface NewsGridProps {
  featuredNews: Post | null;
  news: Post[];
  locale: string;
}

export default function NewsGrid({
  featuredNews,
  news,
  locale,
}: NewsGridProps) {
  const loc = locale as "fr" | "ht" | "en";

  return (
    <div className="space-y-12">
      {/* Featured Story */}
      {featuredNews && (
        <Link
          href={`/${locale}/actualites/${featuredNews.slug}`}
          className="block group"
        >
          <article className="relative overflow-hidden rounded-2xl bg-court border border-line hover:border-gold transition-colors">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Image */}
              {featuredNews.coverImage && (
                <div className="relative h-64 md:h-full overflow-hidden">
                  <img
                    src={featuredNews.coverImage}
                    alt={featuredNews.title[loc] || featuredNews.title.fr}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}

              {/* Content */}
              <div className="p-8 flex flex-col justify-center">
                <span className="inline-block px-3 py-1 bg-gold/20 text-gold text-xs font-semibold uppercase tracking-wider rounded-full mb-4 w-fit">
                  À la une
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-chalk mb-4 font-barlow uppercase group-hover:text-gold transition-colors">
                  {featuredNews.title[loc] || featuredNews.title.fr}
                </h2>
                {featuredNews.excerpt && (
                  <p className="text-chalk/80 text-lg mb-6 line-clamp-3">
                    {featuredNews.excerpt[loc] || featuredNews.excerpt.fr}
                  </p>
                )}
                <div className="flex items-center gap-2 text-chalk/60 text-sm">
                  <Calendar className="w-4 h-4" />
                  <time>
                    {formatDate(featuredNews.publishedAt || new Date(), locale)}
                  </time>
                </div>
              </div>
            </div>
          </article>
        </Link>
      )}

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {news.map((post) => (
          <Link
            key={post.id}
            href={`/${locale}/actualites/${post.slug}`}
            className="block group"
          >
            <article className="h-full bg-court rounded-2xl overflow-hidden border border-line hover:border-gold transition-colors">
              {/* Image */}
              {post.coverImage && (
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.title[loc] || post.title.fr}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-chalk mb-3 font-barlow uppercase group-hover:text-gold transition-colors line-clamp-2">
                  {post.title[loc] || post.title.fr}
                </h3>
                {post.excerpt && (
                  <p className="text-chalk/70 text-sm mb-4 line-clamp-3">
                    {post.excerpt[loc] || post.excerpt.fr}
                  </p>
                )}
                <div className="flex items-center gap-2 text-chalk/60 text-sm">
                  <Calendar className="w-4 h-4" />
                  <time>
                    {formatDate(post.publishedAt || new Date(), locale)}
                  </time>
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
