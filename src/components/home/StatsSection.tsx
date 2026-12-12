"use client";

import { Container } from "@/components/ui/Container";
import { StatCounter } from "@/components/ui/StatCounter";

interface StatsSectionProps {
  yearsServing?: number | null;
  sportsCount?: number | null;
  athletesCount?: number | null;
  volunteersCount?: number | null;
}

export function StatsSection({
  yearsServing,
  sportsCount,
  athletesCount,
  volunteersCount,
}: StatsSectionProps) {
  const stats = [
    yearsServing && { value: yearsServing, label: "Années de service", suffix: "" },
    sportsCount && { value: sportsCount, label: "Sports pratiqués", suffix: "" },
    athletesCount && { value: athletesCount, label: "Athlètes", suffix: "+" },
    volunteersCount && { value: volunteersCount, label: "Bénévoles", suffix: "" },
  ].filter(Boolean) as Array<{ value: number; label: string; suffix: string }>;

  if (stats.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-night border-y border-line">
      <Container>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-display font-bold text-gold mb-2">
                <StatCounter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm md:text-base text-chalk/70 uppercase tracking-wide">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
