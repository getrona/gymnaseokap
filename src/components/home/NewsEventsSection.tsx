import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Calendar, Clock } from "lucide-react";
import { Link } from "@/i18n/routing";

interface Post {
  slug: string;
  type: string;
  title: { fr: string; ht: string; en: string };
  excerpt?: { fr: string; ht: string; en: string } | null;
  coverImage: string | null;
  publishedAt: Date | null;
  eventStart?: Date | null;
}

interface NewsEventsSectionProps {
  news: Post[];
  events: Post[];
  locale: string;
  newsEyebrow: string;
  newsTitle: string;
  eventsEyebrow: string;
  eventsTitle: string;
  viewAllNews: string;
  viewAllEvents: string;
}

export function NewsEventsSection({
  news,
  events,
  locale,
  newsEyebrow,
  newsTitle,
  eventsEyebrow,
  eventsTitle,
  viewAllNews,
  viewAllEvents,
}: NewsEventsSectionProps) {
  const hasNews = news.length > 0;
  const hasEvents = events.length > 0;

  if (!hasNews && !hasEvents) {
    return null;
  }

  return (
    <section className="py-20 bg-court">
      <Container>
        {/* News */}
        {hasNews && (
          <div className="mb-16">
            <SectionHeading eyebrow={newsEyebrow} title={newsTitle} />
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.slice(0, 3).map((post) => (
                <Link key={post.slug} href={`/actualites/${post.slug}`}>
                  <Card className="h-full hover:border-gold transition-all duration-300 cursor-pointer overflow-hidden">
                    {post.coverImage && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={post.coverImage}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-xs text-chalk/60 mb-3">
                        <Clock size={14} />
                        {post.publishedAt && formatDate(post.publishedAt, locale)}
                      </div>
                      <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                        {post.title[locale as keyof typeof post.title]}
                      </h3>
                      {post.excerpt && (
                        <p className="text-sm text-chalk/70 line-clamp-3">
                          {post.excerpt[locale as keyof typeof post.excerpt]}
                        </p>
                      )}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link href="/actualites">
                <Button variant="ghost">{viewAllNews} →</Button>
              </Link>
            </div>
          </div>
        )}

        {/* Events */}
        {hasEvents && (
          <div>
            <SectionHeading eyebrow={eventsEyebrow} title={eventsTitle} />
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.slice(0, 3).map((event) => (
                <Link key={event.slug} href={`/actualites/${event.slug}`}>
                  <Card className="h-full hover:border-gold transition-all duration-300 cursor-pointer overflow-hidden">
                    {event.coverImage && (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={event.coverImage}
                          alt=""
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                        <Badge variant="gold" className="absolute top-4 right-4">
                          Événement
                        </Badge>
                      </div>
                    )}
                    <div className="p-6">
                      {event.eventStart && (
                        <div className="flex items-center gap-2 text-xs text-gold mb-3">
                          <Calendar size={14} />
                          {formatDate(event.eventStart, locale)}
                        </div>
                      )}
                      <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                        {event.title[locale as keyof typeof event.title]}
                      </h3>
                      {event.excerpt && (
                        <p className="text-sm text-chalk/70 line-clamp-3">
                          {event.excerpt[locale as keyof typeof event.excerpt]}
                        </p>
                      )}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Link href="/evenements">
                <Button variant="ghost">{viewAllEvents} →</Button>
              </Link>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

function formatDate(date: Date, locale: string): string {
  // Use fr locale for ht since Intl may not support ht
  const formatLocale = locale === "ht" ? "fr" : locale;
  return new Date(date).toLocaleDateString(formatLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
