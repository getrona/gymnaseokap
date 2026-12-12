import Link from "next/link";
import type { InferSelectModel } from "drizzle-orm";
import { posts } from "@/db/schema";
import { formatDate } from "@/lib/utils";
import { Calendar } from "lucide-react";

type Post = InferSelectModel<typeof posts>;

interface RelatedPostsProps {
  posts: Post[];
  locale: string;
}

export default function RelatedPosts({ posts: items, locale }: RelatedPostsProps) {
  const loc = locale as "fr" | "ht" | "en";
  const basePath = items[0]?.type === "event" ? "evenements" : "actualites";

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {items.map((post) => (
        <Link
          key={post.id}
          href={`/${locale}/${basePath}/${post.slug}`}
          className="block group"
        >
          <article className="h-full bg-night rounded-2xl overflow-hidden border border-line hover:border-gold transition-colors">
            {/* Image */}
            {post.coverImage && (
              <div className="relative h-40 overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title[loc] || post.title.fr}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            )}

            {/* Content */}
            <div className="p-4">
              <h3 className="text-lg font-bold text-chalk mb-2 font-barlow uppercase group-hover:text-gold transition-colors line-clamp-2">
                {post.title[loc] || post.title.fr}
              </h3>
              <div className="flex items-center gap-2 text-chalk/60 text-sm">
                <Calendar className="w-3 h-3" />
                <time>
                  {formatDate(post.publishedAt || new Date(), locale)}
                </time>
              </div>
            </div>
          </article>
        </Link>
      ))}
    </div>
  );
}
