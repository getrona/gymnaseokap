import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Link } from "@/i18n/routing";

interface ProjectNeed {
  item: { fr: string; ht: string; en: string };
  quantityNeeded: number;
  quantityPledged: number;
}

interface Project {
  slug: string;
  title: { fr: string; ht: string; en: string };
  summary: { fr: string; ht: string; en: string };
  status: string;
  goalMinor: number;
  raisedMinor: number;
  currency: string;
  coverImage: string | null;
  isFeatured: boolean;
  needs?: ProjectNeed[];
}

interface ProjectsSectionProps {
  projects: Project[];
  locale: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  viewAllText: string;
}

const statusLabels: Record<string, Record<string, string>> = {
  planned: { fr: "Planifié", ht: "Planifye", en: "Planned" },
  fundraising: { fr: "Collecte en cours", ht: "Kolèkt an kou", en: "Fundraising" },
  in_progress: { fr: "En cours", ht: "An kou", en: "In Progress" },
  completed: { fr: "Terminé", ht: "Fini", en: "Completed" },
};

export function ProjectsSection({
  projects,
  locale,
  eyebrow,
  title,
  subtitle,
  viewAllText,
}: ProjectsSectionProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-court">
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />

        <div className="mt-12 grid gap-8">
          {projects.map((project) => (
            <Card key={project.slug} className="overflow-hidden">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Image */}
                <div className="relative h-64 md:h-full min-h-[300px]">
                  <div
                    className="w-full h-full bg-cover bg-center"
                    style={{
                      backgroundImage: project.coverImage
                        ? `url(${project.coverImage})`
                        : "url(/public/placeholder/project-generic.jpg)",
                    }}
                  />
                  <Badge
                    variant="gold"
                    className="absolute top-4 left-4"
                  >
                    {statusLabels[project.status]?.[locale] || project.status}
                  </Badge>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col">
                  <h3 className="text-2xl font-display font-bold uppercase mb-3">
                    {project.title[locale as keyof typeof project.title]}
                  </h3>
                  <p className="text-chalk/70 mb-6 flex-grow">
                    {project.summary[locale as keyof typeof project.summary]}
                  </p>

                  {/* Progress */}
                  {project.goalMinor > 0 && (
                    <div className="mb-6">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gold">
                          {formatCurrency(project.raisedMinor, project.currency)} levés
                        </span>
                        <span className="text-chalk/60">
                          Objectif: {formatCurrency(project.goalMinor, project.currency)}
                        </span>
                      </div>
                      <ProgressBar value={project.raisedMinor} max={project.goalMinor} />
                    </div>
                  )}

                  {/* Top 3 needs */}
                  {project.needs && project.needs.length > 0 && (
                    <div className="mb-6">
                      <p className="text-xs uppercase tracking-wider text-gold mb-3">
                        Besoins prioritaires
                      </p>
                      <ul className="space-y-2">
                        {project.needs.slice(0, 3).map((need, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <span className="text-gold mt-1">•</span>
                            <span className="text-chalk/70">
                              {need.item[locale as keyof typeof need.item]} (
                              {need.quantityPledged}/{need.quantityNeeded})
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Link href={`/projets/${project.slug}`}>
                    <Button variant="outline">En savoir plus</Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link href="/projets">
            <Button variant="ghost">{viewAllText} →</Button>
          </Link>
        </div>
      </Container>
    </section>
  );
}

function formatCurrency(amountMinor: number, currency: string): string {
  const amount = amountMinor / 100;
  if (currency === "USD") {
    return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }
  return `${amount.toLocaleString("fr-HT", { minimumFractionDigits: 0, maximumFractionDigits: 0 })} HTG`;
}
