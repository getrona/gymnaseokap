import type { InferSelectModel } from "drizzle-orm";
import { projectNeeds } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import { formatMoney } from "@/lib/utils";

type Need = InferSelectModel<typeof projectNeeds>;

interface ProjectNeedsProps {
  needs: Need[];
  locale: string;
  translations: any;
  projectSlug: string;
}

export default function ProjectNeeds({
  needs,
  locale,
  translations: t,
  projectSlug,
}: ProjectNeedsProps) {
  const loc = locale as "fr" | "ht" | "en";

  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <SectionHeading
          eyebrow={t("needs.eyebrow")}
          title={t("needs.title")}
          subtitle={t("needs.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {needs.map((need) => {
            const progress =
              need.quantityNeeded > 0
                ? Math.min(
                    (need.quantityPledged / need.quantityNeeded) * 100,
                    100
                  )
                : 0;

            return (
              <div
                key={need.id}
                className="bg-night rounded-2xl p-6 hover:ring-2 ring-gold/30 transition-all"
              >
                <h3 className="text-xl font-bold text-chalk mb-4 font-barlow uppercase">
                  {need.item[loc] || need.item.fr}
                </h3>

                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-chalk/70 mb-2">
                    <span>
                      {need.quantityPledged} / {need.quantityNeeded}
                    </span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-3 bg-line rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Unit cost */}
                {need.unitCostMinor && (
                  <p className="text-chalk/60 text-sm mb-6">
                    {t("needs.unitCost")}:{" "}
                    <span className="text-gold font-semibold">
                      {formatMoney(need.unitCostMinor, need.currency!, locale)}
                    </span>
                  </p>
                )}

                {/* CTA */}
                <Button
                  variant="outline"
                  size="sm"
                  href={`/${locale}/soutenir?need=${need.id}#materiel`}
                  className="w-full"
                >
                  {t("needs.cta")}
                </Button>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
