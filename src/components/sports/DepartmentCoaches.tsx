"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { coaches } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

type Coach = InferSelectModel<typeof coaches>;

interface DepartmentCoachesProps {
  coaches: Coach[];
  locale: string;
}

export default function DepartmentCoaches({
  coaches,
  locale,
}: DepartmentCoachesProps) {
  const loc = locale as "fr" | "ht" | "en";
  const t = useTranslations("departmentPage.coaches");
  const [currentIndex, setCurrentIndex] = useState(0);

  if (coaches.length === 0) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? coaches.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === coaches.length - 1 ? 0 : prev + 1));
  };

  const currentCoach = coaches[currentIndex];

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          theme="dark"
        />

        <div className="mt-12 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-[300px,1fr] gap-8 items-center">
            {/* Photo */}
            <div className="relative mx-auto">
              {currentCoach.photo ? (
                <div className="relative w-64 h-64 md:w-72 md:h-72">
                  <img
                    src={currentCoach.photo}
                    alt={currentCoach.name}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                  <div className="absolute inset-0 ring-4 ring-gold/20 rounded-2xl" />
                </div>
              ) : (
                <div className="w-64 h-64 md:w-72 md:h-72 rounded-2xl bg-court flex items-center justify-center ring-4 ring-gold/20">
                  <span className="text-6xl font-bold text-gold font-barlow uppercase">
                    {currentCoach.name.charAt(0)}
                  </span>
                </div>
              )}
            </div>

            {/* Info */}
            <div className="text-center md:text-left">
              <h3 className="text-3xl font-bold text-chalk mb-2 font-barlow uppercase">
                {currentCoach.name}
              </h3>
              <p className="text-gold font-semibold mb-4">
                {currentCoach.role[loc] || currentCoach.role.fr}
              </p>
              {currentCoach.bio && (
                <p className="text-chalk/80 leading-relaxed">
                  {currentCoach.bio[loc] || currentCoach.bio.fr}
                </p>
              )}
            </div>
          </div>

          {/* Carousel Controls */}
          {coaches.length > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={handlePrev}
                className="p-3 rounded-full bg-court hover:bg-gold hover:text-night transition-colors text-chalk"
                aria-label="Previous coach"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                {coaches.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentIndex
                        ? "bg-gold w-8"
                        : "bg-chalk/30 hover:bg-chalk/50"
                    }`}
                    aria-label={`Go to coach ${index + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                className="p-3 rounded-full bg-court hover:bg-gold hover:text-night transition-colors text-chalk"
                aria-label="Next coach"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
