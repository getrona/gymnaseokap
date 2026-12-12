"use client";

import { useRouter } from "next/navigation";
import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";

type Department = InferSelectModel<typeof departments>;

interface NewsFiltersProps {
  departments: Department[];
  locale: string;
  currentDepartment?: string;
  currentSearch?: string;
}

export default function NewsFilters({
  departments: depts,
  locale,
  currentDepartment,
  currentSearch,
}: NewsFiltersProps) {
  const router = useRouter();
  const loc = locale as "fr" | "ht" | "en";

  const buildUrl = (departmentId?: string) => {
    const params = new URLSearchParams();
    if (departmentId) params.set("department", departmentId);
    if (currentSearch) params.set("search", currentSearch);
    const query = params.toString();
    return `/${locale}/actualites${query ? `?${query}` : ""}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* All */}
      <button
        onClick={() => router.push(buildUrl())}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          !currentDepartment
            ? "bg-gold text-night"
            : "bg-night border border-line text-chalk hover:border-gold"
        }`}
      >
        Tout
      </button>

      {/* Departments */}
      {depts.map((dept) => (
        <button
          key={dept.id}
          onClick={() => router.push(buildUrl(dept.id))}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            currentDepartment === dept.id
              ? "bg-gold text-night"
              : "bg-night border border-line text-chalk hover:border-gold"
          }`}
        >
          {dept.name[loc] || dept.name.fr}
        </button>
      ))}
    </div>
  );
}
