"use client";

import { useRouter } from "next/navigation";
import type { InferSelectModel } from "drizzle-orm";
import { departments, projects } from "@/db/schema";

type Department = InferSelectModel<typeof departments>;
type Project = InferSelectModel<typeof projects>;

interface GalleryFiltersProps {
  albums: string[];
  departments: Department[];
  projects: Project[];
  locale: string;
  currentAlbum?: string;
  currentDepartment?: string;
  currentProject?: string;
}

export default function GalleryFilters({
  albums,
  departments: depts,
  projects: projs,
  locale,
  currentAlbum,
  currentDepartment,
  currentProject,
}: GalleryFiltersProps) {
  const router = useRouter();
  const loc = locale as "fr" | "ht" | "en";

  const buildUrl = (filters: {
    album?: string;
    department?: string;
    project?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters.album) params.set("album", filters.album);
    if (filters.department) params.set("department", filters.department);
    if (filters.project) params.set("project", filters.project);
    const query = params.toString();
    return `/${locale}/galerie${query ? `?${query}` : ""}`;
  };

  const hasActiveFilters = currentAlbum || currentDepartment || currentProject;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Reset */}
      {hasActiveFilters && (
        <button
          onClick={() => router.push(`/${locale}/galerie`)}
          className="px-4 py-2 rounded-full bg-night border border-line text-chalk/60 hover:text-chalk hover:border-gold text-sm transition-colors"
        >
          Tout
        </button>
      )}

      {/* Featured Albums */}
      {albums.includes("Hier · Aujourd'hui · Demain") && (
        <button
          onClick={() =>
            router.push(
              buildUrl({
                album: "Hier · Aujourd'hui · Demain",
                department: currentDepartment,
                project: currentProject,
              })
            )
          }
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            currentAlbum === "Hier · Aujourd'hui · Demain"
              ? "bg-gold text-night"
              : "bg-night border border-line text-chalk hover:border-gold"
          }`}
        >
          Hier · Aujourd&apos;hui · Demain
        </button>
      )}

      {/* Other Albums */}
      {albums
        .filter((a) => a !== "Hier · Aujourd'hui · Demain")
        .map((album) => (
          <button
            key={album}
            onClick={() =>
              router.push(
                buildUrl({
                  album,
                  department: currentDepartment,
                  project: currentProject,
                })
              )
            }
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              currentAlbum === album
                ? "bg-gold text-night"
                : "bg-night border border-line text-chalk hover:border-gold"
            }`}
          >
            {album}
          </button>
        ))}

      {/* Departments */}
      {depts.map((dept) => (
        <button
          key={dept.id}
          onClick={() =>
            router.push(
              buildUrl({
                album: currentAlbum,
                department: dept.id,
                project: currentProject,
              })
            )
          }
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            currentDepartment === dept.id
              ? "bg-gold text-night"
              : "bg-night border border-line text-chalk hover:border-gold"
          }`}
        >
          {dept.name[loc] || dept.name.fr}
        </button>
      ))}

      {/* Projects */}
      {projs.map((proj) => (
        <button
          key={proj.id}
          onClick={() =>
            router.push(
              buildUrl({
                album: currentAlbum,
                department: currentDepartment,
                project: proj.id,
              })
            )
          }
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            currentProject === proj.id
              ? "bg-gold text-night"
              : "bg-night border border-line text-chalk hover:border-gold"
          }`}
        >
          {proj.title[loc] || proj.title.fr}
        </button>
      ))}
    </div>
  );
}
