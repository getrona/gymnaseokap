import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { DollarSign, Package, Users, Handshake } from "lucide-react";
import { Link } from "@/i18n/routing";

interface HowToHelpSectionProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  donate: { title: string; description: string };
  equipment: { title: string; description: string };
  volunteer: { title: string; description: string };
  partner: { title: string; description: string };
}

const icons = {
  donate: DollarSign,
  equipment: Package,
  volunteer: Users,
  partner: Handshake,
};

export function HowToHelpSection({
  eyebrow,
  title,
  subtitle,
  donate,
  equipment,
  volunteer,
  partner,
}: HowToHelpSectionProps) {
  const ways = [
    { ...donate, icon: "donate", anchor: "#donner" },
    { ...equipment, icon: "equipment", anchor: "#materiel" },
    { ...volunteer, icon: "volunteer", anchor: "#benevolat" },
    { ...partner, icon: "partner", anchor: "#partenaire" },
  ];

  return (
    <section className="py-20 bg-night">
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ways.map((way, index) => {
            const Icon = icons[way.icon as keyof typeof icons];
            return (
              <Link
                key={index}
                href={`/soutenir${way.anchor}`}
                className="group"
              >
                <Card className="h-full hover:border-gold transition-all duration-300 cursor-pointer">
                  <div className="p-6 flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center mb-4 group-hover:bg-gold/20 transition-colors">
                      <Icon size={32} className="text-gold" />
                    </div>
                    <h3 className="text-xl font-display font-bold uppercase mb-3 group-hover:text-gold transition-colors">
                      {way.title}
                    </h3>
                    <p className="text-sm text-chalk/70">{way.description}</p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
