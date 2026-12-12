import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";

type Department = InferSelectModel<typeof departments> & {
  schedules: Array<{
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    groupLabel: { fr: string; ht: string; en: string } | null;
  }>;
};

interface ScheduleMatrixProps {
  departments: Department[];
  locale: string;
}

const DAYS = [
  { key: "sunday", value: 0 },
  { key: "monday", value: 1 },
  { key: "tuesday", value: 2 },
  { key: "wednesday", value: 3 },
  { key: "thursday", value: 4 },
  { key: "friday", value: 5 },
  { key: "saturday", value: 6 },
];

const TIME_SLOTS = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getDayName(dayKey: string, locale: string): string {
  const names: Record<string, Record<string, string>> = {
    sunday: { fr: "Dim", ht: "Dim", en: "Sun" },
    monday: { fr: "Lun", ht: "Len", en: "Mon" },
    tuesday: { fr: "Mar", ht: "Mad", en: "Tue" },
    wednesday: { fr: "Mer", ht: "Mèk", en: "Wed" },
    thursday: { fr: "Jeu", ht: "Jed", en: "Thu" },
    friday: { fr: "Ven", ht: "Van", en: "Fri" },
    saturday: { fr: "Sam", ht: "Sam", en: "Sat" },
  };
  return names[dayKey]?.[locale] || dayKey;
}

export default function ScheduleMatrix({
  departments: depts,
  locale,
}: ScheduleMatrixProps) {
  const loc = locale as "fr" | "ht" | "en";

  // Find schedules that overlap with each time slot
  const getSchedulesForSlot = (day: number, timeSlot: string) => {
    const slotStart = timeToMinutes(timeSlot);
    const slotEnd = slotStart + 60;

    return depts
      .map((dept) => {
        const matchingSchedules = dept.schedules.filter((schedule) => {
          if (schedule.dayOfWeek !== day) return false;

          const scheduleStart = timeToMinutes(schedule.startTime);
          const scheduleEnd = timeToMinutes(schedule.endTime);

          // Check if schedule overlaps with time slot
          return scheduleStart < slotEnd && scheduleEnd > slotStart;
        });

        if (matchingSchedules.length === 0) return null;

        return {
          department: dept,
          schedules: matchingSchedules,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  };

  return (
    <div className="overflow-x-auto -mx-4 md:mx-0">
      <div className="inline-block min-w-full align-middle">
        <div className="overflow-hidden border border-line rounded-2xl">
          <table className="min-w-full divide-y divide-line">
            <thead className="bg-night">
              <tr>
                <th className="sticky left-0 z-10 bg-night px-4 py-3 text-left text-xs font-semibold text-chalk uppercase tracking-wider border-r border-line min-w-[100px]">
                  Heure
                </th>
                {DAYS.map((day) => (
                  <th
                    key={day.key}
                    className="px-4 py-3 text-left text-xs font-semibold text-chalk uppercase tracking-wider min-w-[120px]"
                  >
                    {getDayName(day.key, locale)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-court">
              {TIME_SLOTS.map((timeSlot) => (
                <tr key={timeSlot}>
                  <td className="sticky left-0 z-10 bg-court px-4 py-3 text-sm font-medium text-chalk/80 border-r border-line whitespace-nowrap">
                    {timeSlot}
                  </td>
                  {DAYS.map((day) => {
                    const schedulesInSlot = getSchedulesForSlot(
                      day.value,
                      timeSlot
                    );
                    return (
                      <td key={day.key} className="px-2 py-2">
                        {schedulesInSlot.length > 0 && (
                          <div className="space-y-1">
                            {schedulesInSlot.map((item) => (
                              <div
                                key={item.department.id}
                                className="text-xs px-2 py-1 rounded"
                                style={{
                                  backgroundColor: `${item.department.colorAccent || "#F5B700"}20`,
                                  borderLeft: `3px solid ${item.department.colorAccent || "#F5B700"}`,
                                }}
                              >
                                <div
                                  className="font-semibold truncate"
                                  style={{ color: item.department.colorAccent || "#F5B700" }}
                                >
                                  {item.department.name[loc] ||
                                    item.department.name.fr}
                                </div>
                                {item.schedules[0].groupLabel && (
                                  <div className="text-chalk/60 truncate text-[10px]">
                                    {item.schedules[0].groupLabel[loc] ||
                                      item.schedules[0].groupLabel.fr}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4">
        {depts.map((dept) => (
          <div key={dept.id} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: dept.colorAccent || "#F5B700" }}
            />
            <span className="text-sm text-chalk/80">
              {dept.name[loc] || dept.name.fr}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
