import type { InferSelectModel } from "drizzle-orm";
import { pledges } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { Heart } from "lucide-react";

type Pledge = InferSelectModel<typeof pledges>;

interface ProjectSupportersProps {
  pledges: Pledge[];
  locale: string;
  translations: any;
}

function maskName(name: string): string {
  if (name.length <= 2) return name;
  const firstChar = name[0];
  const lastChar = name[name.length - 1];
  const masked = "*".repeat(Math.max(1, name.length - 2));
  return `${firstChar}${masked}${lastChar}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProjectSupporters({
  pledges,
  locale,
  translations: t,
}: ProjectSupportersProps) {
  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <SectionHeading
          eyebrow={t("supporters.eyebrow")}
          title={t("supporters.title")}
          subtitle={t("supporters.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-16 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {pledges.map((pledge) => {
            const displayName = pledge.isAnonymous
              ? t("supporters.anonymous")
              : maskName(pledge.name);
            const initials = pledge.isAnonymous
              ? "?"
              : getInitials(pledge.name);

            return (
              <div
                key={pledge.id}
                className="bg-night rounded-xl p-4 flex items-center gap-4 hover:ring-2 ring-gold/30 transition-all"
              >
                {/* Avatar */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">
                  {pledge.isAnonymous ? (
                    <Heart className="w-5 h-5" fill="currentColor" />
                  ) : (
                    initials
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-chalk font-semibold truncate">
                    {displayName}
                  </p>
                  {pledge.organization && !pledge.isAnonymous && (
                    <p className="text-xs text-chalk/60 truncate">
                      {pledge.organization}
                    </p>
                  )}
                  {pledge.country && (
                    <p className="text-xs text-chalk/50">{pledge.country}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {pledges.length === 0 && (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-gold/30 mx-auto mb-4" />
            <p className="text-chalk/60">{t("supporters.empty")}</p>
          </div>
        )}
      </Container>
    </section>
  );
}
