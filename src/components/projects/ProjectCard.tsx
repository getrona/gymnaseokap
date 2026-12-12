import Link from "next/link";
import type { InferSelectModel } from "drizzle-orm";
import { projects } from "@/db/schema";
import { formatMoney } from "@/lib/utils";

type Project = InferSelectModel<typeof projects>;

interface ProjectCardProps {
  project: Project;
  locale: string;
}

export default function ProjectCard({ project, locale }: ProjectCardProps) {
  const loc = locale as "fr" | "ht" | "en";
  const title = project.title[loc] || project.title.fr;
  const summary = project.summary[loc] || project.summary.fr;
  
  const progress =
    project.goalMinor > 0
      ? Math.min((project.raisedMinor / project.goalMinor) * 100, 100)
      : 0;

  return (
    <Link
      href={`/${locale}/projets/${project.slug}`}
      className="group bg-court rounded-2xl overflow-hidden hover:ring-4 ring-gold/30 transition-all"
    >
      {project.coverImage && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={project.coverImage}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          {project.isFeatured && (
            <div className="absolute top-4 left-4">
              <span className="inline-block px-3 py-1 text-xs font-bold tracking-wider uppercase bg-gold text-night rounded-full">
                En vedette
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-6">
        <h3 className="text-2xl font-bold text-chalk mb-2 font-barlow uppercase group-hover:text-gold transition-colors">
          {title}
        </h3>
        <p className="text-chalk/80 mb-6">{summary}</p>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-gold font-semibold">
              {formatMoney(project.raisedMinor, project.currency, locale)}
            </span>
            <span className="text-chalk/60">
              {locale === "ht" ? "sou" : locale === "en" ? "of" : "sur"}{" "}
              {formatMoney(project.goalMinor, project.currency, locale)}
            </span>
          </div>
          <div className="h-2 bg-line rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-gold to-glow transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-chalk/60">
            {Math.round(progress)}%{" "}
            {locale === "ht"
              ? "akonpli"
              : locale === "en"
              ? "completed"
              : "accompli"}
          </p>
        </div>
      </div>
    </Link>
  );
}
