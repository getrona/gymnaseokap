import { Container } from "@/components/ui/Container";

interface Partner {
  name: string;
  logo: string | null;
  website: string | null;
}

interface PartnersSectionProps {
  partners: Partner[];
  title: string;
}

export function PartnersSection({ partners, title }: PartnersSectionProps) {
  if (partners.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-line/20">
      <Container>
        <h3 className="text-center text-sm uppercase tracking-widest text-chalk/60 mb-8">
          {title}
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
          {partners.map((partner) => (
            <div key={partner.name} className="grayscale hover:grayscale-0 transition-all duration-300 opacity-60 hover:opacity-100">
              {partner.website ? (
                <a href={partner.website} target="_blank" rel="noopener noreferrer">
                  {partner.logo ? (
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="h-12 w-auto object-contain"
                    />
                  ) : (
                    <span className="text-chalk/70 text-sm font-medium">
                      {partner.name}
                    </span>
                  )}
                </a>
              ) : partner.logo ? (
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="h-12 w-auto object-contain"
                />
              ) : (
                <span className="text-chalk/70 text-sm font-medium">
                  {partner.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
