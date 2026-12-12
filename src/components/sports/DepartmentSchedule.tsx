"use client";

import { useState, useEffect } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { departmentSchedules } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { Clock } from "lucide-react";

type Schedule = InferSelectModel<typeof departmentSchedules>;

interface DepartmentScheduleProps {
  schedules: Schedule[];
  locale: string;
  translations: any;
}

function getDayName(day: number, locale: string): string {
  const daysFr = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const daysHt = ["Dimanch", "Lendi", "Madi", "Mèkredi", "Jedi", "Vandredi", "Samdi"];
  const daysEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  if (locale === "ht") return daysHt[day] || "";
  if (locale === "en") return daysEn[day] || "";
  return daysFr[day] || "";
}

export default function DepartmentSchedule({
  schedules,
  locale,
  translations: t,
}: DepartmentScheduleProps) {
  const [currentDay, setCurrentDay] = useState<number>(0);
  const loc = locale as "fr" | "ht" | "en";

  useEffect(() => {
    // Get current day in Port-au-Prince timezone (UTC-5, no DST)
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const portAuPrinceTime = new Date(utc - 5 * 3600000);
    setCurrentDay(portAuPrinceTime.getDay());
  }, []);

  // Group schedules by day
  const schedulesByDay: Record<number, Schedule[]> = {};
  schedules.forEach((schedule) => {
    if (!schedulesByDay[schedule.dayOfWeek]) {
      schedulesByDay[schedule.dayOfWeek] = [];
    }
    schedulesByDay[schedule.dayOfWeek].push(schedule);
  });

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("schedule.eyebrow")}
          title={t("schedule.title")}
          theme="dark"
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-7 gap-4">
          {[0, 1, 2, 3, 4, 5, 6].map((day) => {
            const daySessions = schedulesByDay[day] || [];
            const isToday = day === currentDay;

            return (
              <div
                key={day}
                className={`rounded-2xl p-6 transition-all ${
                  isToday
                    ? "bg-gold text-night ring-4 ring-gold/30"
                    : "bg-court text-chalk"
                }`}
              >
                {/* Day Name */}
                <div className="text-center mb-4 pb-4 border-b border-current/20">
                  <p
                    className={`text-xs uppercase tracking-wider font-semibold mb-1 ${
                      isToday ? "text-night/70" : "text-chalk/60"
                    }`}
                  >
                    {getDayName(day, locale)}
                  </p>
                  {isToday && (
                    <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-night/20 rounded-full">
                      {t("schedule.today")}
                    </span>
                  )}
                </div>

                {/* Sessions */}
                {daySessions.length > 0 ? (
                  <div className="space-y-3">
                    {daySessions.map((session) => (
                      <div
                        key={session.id}
                        className={`flex items-start gap-2 text-sm ${
                          isToday ? "text-night" : "text-chalk"
                        }`}
                      >
                        <Clock
                          className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                            isToday ? "text-night/70" : "text-gold"
                          }`}
                        />
                        <div>
                          <p className="font-semibold">
                            {session.startTime} - {session.endTime}
                          </p>
                          {session.groupLabel && (
                            <p
                              className={`text-xs mt-0.5 ${
                                isToday ? "text-night/70" : "text-chalk/60"
                              }`}
                            >
                              {session.groupLabel[loc] ||
                                session.groupLabel.fr}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p
                    className={`text-xs text-center ${
                      isToday ? "text-night/60" : "text-chalk/40"
                    }`}
                  >
                    —
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
