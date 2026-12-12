import type { InferSelectModel } from "drizzle-orm";
import { departments, departmentSchedules } from "@/db/schema";
import Container from "@/components/ui/Container";
import { Clock, Users, Award } from "lucide-react";

type Department = InferSelectModel<typeof departments> & {
  schedules: InferSelectModel<typeof departmentSchedules>[];
};

interface DepartmentQuickFactsProps {
  department: Department;
  locale: string;
  translations: any;
}

function getNextSession(
  schedules: InferSelectModel<typeof departmentSchedules>[]
): string | null {
  if (!schedules || schedules.length === 0) return null;

  const now = new Date();
  const currentDay = now.getDay();
  const currentTime = now.toTimeString().slice(0, 5);

  // Find next session today or in upcoming days
  for (let i = 0; i < 7; i++) {
    const targetDay = (currentDay + i) % 7;
    const todaySessions = schedules.filter((s) => s.dayOfWeek === targetDay);

    for (const session of todaySessions) {
      if (i === 0 && session.startTime <= currentTime) continue;
      return `${getDayName(targetDay)} ${session.startTime}`;
    }
  }

  return null;
}

function getDayName(day: number): string {
  const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  return days[day] || "";
}

export default function DepartmentQuickFacts({
  department,
  locale,
  translations: t,
}: DepartmentQuickFactsProps) {
  const loc = locale as "fr" | "ht" | "en";
  const nextSession = getNextSession(department.schedules);
  const ageGroups = department.ageGroups
    ? department.ageGroups[loc] || department.ageGroups.fr
    : null;

  // Don't render if no facts available
  if (!nextSession && !ageGroups) return null;

  return (
    <section className="bg-court border-b border-line">
      <Container>
        <div className="py-8 flex flex-wrap items-center gap-8 justify-center md:justify-start">
          {nextSession && (
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gold/10 text-gold">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-chalk/60 uppercase tracking-wider">
                  {t("quickFacts.nextSession")}
                </p>
                <p className="text-chalk font-semibold">{nextSession}</p>
              </div>
            </div>
          )}

          {ageGroups && (
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gold/10 text-gold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-chalk/60 uppercase tracking-wider">
                  {t("quickFacts.ageGroups")}
                </p>
                <p className="text-chalk font-semibold">{ageGroups}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gold/10 text-gold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-chalk/60 uppercase tracking-wider">
                {t("quickFacts.levels")}
              </p>
              <p className="text-chalk font-semibold">
                {t("quickFacts.allLevels")}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
