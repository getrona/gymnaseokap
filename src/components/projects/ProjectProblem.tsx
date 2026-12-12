import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { Clock, Shield, Users, Zap } from "lucide-react";

interface ProjectProblemProps {
  locale: string;
  translations: any;
}

const PROBLEM_CARDS = [
  {
    icon: Clock,
    titleKey: "problem.card1.title",
    descKey: "problem.card1.desc",
    stat: "[À COMPLÉTER]",
  },
  {
    icon: Shield,
    titleKey: "problem.card2.title",
    descKey: "problem.card2.desc",
    stat: "[À COMPLÉTER]",
  },
  {
    icon: Users,
    titleKey: "problem.card3.title",
    descKey: "problem.card3.desc",
    stat: "[À COMPLÉTER]",
  },
  {
    icon: Zap,
    titleKey: "problem.card4.title",
    descKey: "problem.card4.desc",
    stat: "[À COMPLÉTER]",
  },
];

export default function ProjectProblem({
  locale,
  translations: t,
}: ProjectProblemProps) {
  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <SectionHeading
          eyebrow={t("problem.eyebrow")}
          title={t("problem.title")}
          subtitle={t("problem.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {PROBLEM_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className="bg-night rounded-2xl p-8 text-center hover:ring-2 ring-gold/30 transition-all group"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 text-gold mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-chalk mb-3 font-barlow uppercase">
                  {t(card.titleKey)}
                </h3>
                <p className="text-chalk/70 mb-4">{t(card.descKey)}</p>
                <p className="text-3xl font-bold text-gold font-barlow">
                  {card.stat}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
