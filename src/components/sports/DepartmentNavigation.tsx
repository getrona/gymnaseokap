import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";
import Container from "@/components/ui/Container";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type Department = InferSelectModel<typeof departments>;

interface DepartmentNavigationProps {
  currentSlug: string;
  allDepartments: Department[];
  locale: string;
  translations: any;
}

export default function DepartmentNavigation({
  currentSlug,
  allDepartments,
  locale,
  translations: t,
}: DepartmentNavigationProps) {
  const loc = locale as "fr" | "ht" | "en";
  const currentIndex = allDepartments.findIndex((d) => d.slug === currentSlug);

  if (currentIndex === -1) return null;

  const prevDept =
    allDepartments[
      currentIndex === 0 ? allDepartments.length - 1 : currentIndex - 1
    ];
  const nextDept =
    allDepartments[
      currentIndex === allDepartments.length - 1 ? 0 : currentIndex + 1
    ];

  return (
    <section className="border-t border-line bg-court">
      <Container>
        <div className="py-8 flex items-center justify-between gap-8">
          {/* Previous */}
          <Link
            href={`/${locale}/sports/${prevDept.slug}`}
            className="group flex items-center gap-3 text-chalk hover:text-gold transition-colors"
          >
            <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <div className="text-left">
              <p className="text-xs text-chalk/60 uppercase tracking-wider mb-1">
                {t("navigation.previous")}
              </p>
              <p className="font-semibold">
                {prevDept.name[loc] || prevDept.name.fr}
              </p>
            </div>
          </Link>

          {/* Center - All Sports */}
          <Link
            href={`/${locale}/sports`}
            className="hidden md:block px-6 py-3 text-sm font-medium tracking-wide uppercase bg-night hover:bg-gold hover:text-night transition-colors rounded-full text-chalk"
          >
            {t("navigation.allSports")}
          </Link>

          {/* Next */}
          <Link
            href={`/${locale}/sports/${nextDept.slug}`}
            className="group flex items-center gap-3 text-chalk hover:text-gold transition-colors"
          >
            <div className="text-right">
              <p className="text-xs text-chalk/60 uppercase tracking-wider mb-1">
                {t("navigation.next")}
              </p>
              <p className="font-semibold">
                {nextDept.name[loc] || nextDept.name.fr}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
