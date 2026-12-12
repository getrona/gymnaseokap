"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { departments } from "@/db/schema";
import type { InferSelectModel } from "drizzle-orm";

type Department = InferSelectModel<typeof departments>;

interface SportsGridProps {
  departments: Department[];
}

type FilterCategory = "tous" | "raquette" | "ballon" | "combat" | "autre";

const FILTER_CATEGORIES: FilterCategory[] = ["tous", "raquette", "ballon", "combat", "autre"];

export default function SportsGrid({ departments }: SportsGridProps) {
  const locale = useLocale() as "fr" | "ht" | "en";
  const t = useTranslations("sports");
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("tous");

  const filteredDepartments =
    activeFilter === "tous"
      ? departments
      : departments.filter((d) => d.category === activeFilter);

  return (
    <div className="space-y-12">
      {/* Filter Chips */}
      <div className="flex flex-wrap justify-center gap-3">
        {FILTER_CATEGORIES.map((category) => {
          const isActive = activeFilter === category;
          return (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className="relative px-6 py-2.5 text-sm font-medium tracking-wide uppercase transition-colors rounded-full"
            >
              {/* Background with animation */}
              {isActive ? (
                <motion.div
                  layoutId="activeFilter"
                  className="absolute inset-0 bg-gold rounded-full"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              ) : (
                <div className="absolute inset-0 border border-line rounded-full" />
              )}

              {/* Text */}
              <span
                className={`relative z-10 ${
                  isActive ? "text-night" : "text-chalk"
                }`}
              >
                {t(`filters.${category}`)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Count */}
      <p className="text-center text-chalk/60">
        {t("count", { count: filteredDepartments.length })}
      </p>

      {/* Grid */}
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredDepartments.map((dept) => (
            <motion.div
              key={dept.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <Link href={`/${locale}/sports/${dept.slug}`}>
                <div className="group relative bg-court rounded-2xl overflow-hidden h-80 transition-transform duration-300 hover:scale-[1.02]">
                  {/* Cover Image */}
                  {dept.coverImage ? (
                    <img
                      src={dept.coverImage}
                      alt={dept.name[locale] || dept.name.fr}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-court to-night" />
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-transparent" />

                  {/* Content */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-end">
                    {/* Category Badge */}
                    <div className="mb-3">
                      <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase bg-gold/20 backdrop-blur-sm text-gold border border-gold/30 rounded-full">
                        {t(`filters.${dept.category}`)}
                      </span>
                    </div>

                    {/* Name */}
                    <h3 className="text-2xl font-bold text-chalk mb-2 font-barlow uppercase tracking-tight">
                      {dept.name[locale] || dept.name.fr}
                    </h3>

                    {/* Short Description */}
                    <p className="text-chalk/80 text-sm line-clamp-2 mb-4">
                      {dept.shortDescription[locale] ||
                        dept.shortDescription.fr}
                    </p>

                    {/* Hover indicator */}
                    <div className="flex items-center gap-2 text-gold text-sm font-medium">
                      <span>{t("learnMore")}</span>
                      <svg
                        className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Gold glow on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-t from-gold/20 to-transparent" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {filteredDepartments.length === 0 && (
        <div className="text-center py-16">
          <p className="text-chalk/60">{t("noResults")}</p>
        </div>
      )}
    </div>
  );
}
