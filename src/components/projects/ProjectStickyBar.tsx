"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";

interface ProjectStickyBarProps {
  projectTitle: { fr: string; ht: string; en: string };
  locale: string;
  translations: any;
}

export default function ProjectStickyBar({
  projectTitle,
  locale,
  translations: t,
}: ProjectStickyBarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const loc = locale as "fr" | "ht" | "en";
  const title = projectTitle[loc] || projectTitle.fr;

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar after scrolling past hero (approx 80vh)
      setIsVisible(window.scrollY > window.innerHeight * 0.8);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 bg-court border-t border-line backdrop-blur-lg bg-opacity-95 transition-transform duration-300 md:hidden ${
        isVisible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="px-4 py-3 flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-chalk font-semibold truncate text-sm">{title}</p>
        </div>
        <Button
          variant="primary"
          size="sm"
          href={`/${locale}/soutenir`}
        >
          {t("stickyBar.cta")}
        </Button>
      </div>
    </div>
  );
}
