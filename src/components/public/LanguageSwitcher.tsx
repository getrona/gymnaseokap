"use client";

import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

const languages = [
  { code: "fr", label: "Français" },
  { code: "ht", label: "Kreyòl" },
  { code: "en", label: "English" },
];

export function LanguageSwitcher() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  const currentLocale = params.locale as string;

  const handleChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentLocale}
        onChange={(e) => handleChange(e.target.value)}
        className="bg-court border border-line text-chalk rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
        aria-label={t("language")}
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
