import type { InferSelectModel } from "drizzle-orm";
import { projectPhases } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { Check, Clock, Circle } from "lucide-react";

type Phase = InferSelectModel<typeof projectPhases>;

interface ProjectPhasesProps {
  phases: Phase[];
  locale: string;
  translations: any;
}

function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return Check;
    case "in_progress":
      return Clock;
    default:
      return Circle;
  }
}

function getStatusColor(status: string) {
  switch (status) {
    case "completed":
      return "text-green-500 bg-green-500/10 border-green-500/30";
    case "in_progress":
      return "text-gold bg-gold/10 border-gold/30";
    default:
      return "text-chalk/40 bg-chalk/5 border-chalk/20";
  }
}

export default function ProjectPhases({
  phases,
  locale,
  translations: t,
}: ProjectPhasesProps) {
  const loc = locale as "fr" | "ht" | "en";

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("phases.eyebrow")}
          title={t("phases.title")}
          align="center"
          theme="dark"
        />

        <div className="mt-16 max-w-4xl mx-auto">
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-line md:left-1/2" />

            {/* Phases */}
            <div className="space-y-12">
              {phases.map((phase, index) => {
                const Icon = getStatusIcon(phase.status);
                const isLeft = index % 2 === 0;

                return (
                  <div
                    key={phase.id}
                    className={`relative flex items-start gap-8 ${
                      isLeft ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* Content */}
                    <div
                      className={`flex-1 ${
                        isLeft ? "md:text-right" : "md:text-left"
                      } pl-20 md:pl-0`}
                    >
                      <div className="inline-block">
                        <span
                          className={`inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border mb-3 ${getStatusColor(
                            phase.status
                          )}`}
                        >
                          {t(`phases.status.${phase.status}`)}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-chalk mb-2 font-barlow uppercase">
                        {phase.title[loc] || phase.title.fr}
                      </h3>
                      {phase.description && (
                        <p className="text-chalk/70">
                          {phase.description[loc] || phase.description.fr}
                        </p>
                      )}
                      {phase.targetDate && (
                        <p className="mt-2 text-sm text-chalk/50">
                          {t("phases.target")}:{" "}
                          {new Intl.DateTimeFormat(
                            locale === "ht" ? "fr" : locale,
                            {
                              year: "numeric",
                              month: "long",
                            }
                          ).format(new Date(phase.targetDate))}
                        </p>
                      )}
                    </div>

                    {/* Icon - centered on timeline */}
                    <div className="absolute left-8 md:left-1/2 md:-translate-x-1/2 flex items-center justify-center w-16 h-16 rounded-full bg-court border-4 border-night">
                      <Icon className={`w-7 h-7 ${getStatusColor(phase.status).split(" ")[0]}`} />
                    </div>

                    {/* Spacer for alternating layout */}
                    <div className="hidden md:block flex-1" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
