import type { InferSelectModel } from "drizzle-orm";
import { posts } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { Calendar, Clock } from "lucide-react";
import Link from "next/link";

type Post = InferSelectModel<typeof posts>;

interface DepartmentEventsProps {
  events: Post[];
  locale: string;
  translations: any;
}

function formatEventDate(start: Date | null, end: Date | null, locale: string): string {
  if (!start) return "";

  // Format in Port-au-Prince timezone using FR locale (HT not supported by Intl)
  const formatLocale = locale === "ht" ? "fr" : locale;
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "America/Port-au-Prince",
    month: "short",
    day: "numeric",
  };

  const startStr = new Intl.DateTimeFormat(formatLocale, options).format(start);

  if (!end || start.toDateString() === end.toDateString()) {
    return startStr;
  }

  const endStr = new Intl.DateTimeFormat(formatLocale, options).format(end);
  return `${startStr} - ${endStr}`;
}

function formatEventTime(start: Date | null, end: Date | null, locale: string): string {
  if (!start) return "";

  const formatLocale = locale === "ht" ? "fr" : locale;
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "America/Port-au-Prince",
    hour: "2-digit",
    minute: "2-digit",
  };

  const startStr = new Intl.DateTimeFormat(formatLocale, options).format(start);

  if (!end) return startStr;

  const endStr = new Intl.DateTimeFormat(formatLocale, options).format(end);
  return `${startStr} - ${endStr}`;
}

export default function DepartmentEvents({
  events,
  locale,
  translations: t,
}: DepartmentEventsProps) {
  const loc = locale as "fr" | "ht" | "en";

  if (events.length === 0) return null;

  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <SectionHeading
          eyebrow={t("events.eyebrow")}
          title={t("events.title")}
          theme="dark"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Link
              key={event.id}
              href={`/${locale}/actualites/${event.slug}`}
              className="group bg-night rounded-2xl overflow-hidden hover:ring-4 ring-gold/30 transition-all"
            >
              {event.coverImage && (
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={event.coverImage}
                    alt={event.title[loc] || event.title.fr}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-4 text-xs text-chalk/60 mb-3">
                  {event.eventStart && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-gold" />
                      <span>
                        {formatEventDate(event.eventStart, event.eventEnd, locale)}
                      </span>
                    </div>
                  )}
                  {event.eventStart && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-gold" />
                      <span>
                        {formatEventTime(event.eventStart, event.eventEnd, locale)}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-bold text-chalk mb-2 font-barlow uppercase group-hover:text-gold transition-colors">
                  {event.title[loc] || event.title.fr}
                </h3>

                {event.excerpt && (
                  <p className="text-chalk/80 text-sm line-clamp-2">
                    {event.excerpt[loc] || event.excerpt.fr}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
