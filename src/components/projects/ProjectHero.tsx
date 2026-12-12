"use client";

import { useEffect, useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { projects } from "@/db/schema";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { formatMoney } from "@/lib/utils";

type Project = InferSelectModel<typeof projects>;

interface ProjectHeroProps {
  project: Project;
  locale: string;
  translations: any;
}

function ProgressRing({
  progress,
  size = 180,
  strokeWidth = 12,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
}) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedProgress / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedProgress(progress), 100);
    return () => clearTimeout(timer);
  }, [progress]);

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      {/* Background ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        fill="none"
        className="text-line"
      />
      {/* Progress ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="text-gold transition-all duration-1000 ease-out"
        style={{
          filter: "drop-shadow(0 0 8px rgba(245, 183, 0, 0.6))",
        }}
      />
    </svg>
  );
}

export default function ProjectHero({
  project,
  locale,
  translations: t,
}: ProjectHeroProps) {
  const loc = locale as "fr" | "ht" | "en";
  const title = project.title[loc] || project.title.fr;
  const summary = project.summary[loc] || project.summary.fr;

  const progress =
    project.goalMinor > 0
      ? Math.min((project.raisedMinor / project.goalMinor) * 100, 100)
      : 0;

  const lastUpdated = project.raisedUpdatedAt
    ? new Intl.DateTimeFormat(locale === "ht" ? "fr" : locale, {
        timeZone: "America/Port-au-Prince",
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(project.raisedUpdatedAt))
    : null;

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      {project.coverImage ? (
        <img
          src={project.coverImage}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-night via-court to-night" />
      )}

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-night/60" />

      {/* Content */}
      <Container className="relative z-10 py-24">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Title */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-chalk font-barlow uppercase tracking-tighter leading-none">
            {title}
          </h1>

          {/* Summary */}
          <p className="text-xl md:text-2xl text-chalk/90 max-w-2xl mx-auto">
            {summary}
          </p>

          {/* Progress Ring */}
          <div className="flex flex-col items-center gap-6 py-8">
            <div className="relative">
              <ProgressRing progress={progress} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-gold font-barlow">
                  {Math.round(progress)}%
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-col sm:flex-row items-center gap-6 text-chalk">
              <div className="text-center">
                <p className="text-3xl font-bold text-gold font-barlow">
                  {formatMoney(project.raisedMinor, project.currency, locale)}
                </p>
                <p className="text-sm text-chalk/60 uppercase tracking-wider">
                  {t("hero.raised")}
                </p>
              </div>
              <div className="text-chalk/40">•</div>
              <div className="text-center">
                <p className="text-3xl font-bold text-chalk font-barlow">
                  {formatMoney(project.goalMinor, project.currency, locale)}
                </p>
                <p className="text-sm text-chalk/60 uppercase tracking-wider">
                  {t("hero.goal")}
                </p>
              </div>
            </div>

            {lastUpdated && (
              <p className="text-xs text-chalk/50 italic">
                {t("hero.updated")} {lastUpdated}
              </p>
            )}
          </div>

          {/* CTA */}
          <div>
            <Button
              variant="primary"
              size="lg"
              href={`/${locale}/soutenir?project=${project.slug}`}
            >
              {t("hero.cta")}
            </Button>
          </div>
        </div>
      </Container>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-gold/50 rounded-full flex items-start justify-center p-2">
          <div className="w-1 h-3 bg-gold/50 rounded-full" />
        </div>
      </div>
    </section>
  );
}
