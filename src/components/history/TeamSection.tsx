import { Container } from "@/components/ui/Container";

interface TeamMember {
  name: string;
  role: { fr: string; ht: string; en: string };
  bio: { fr: string; ht: string; en: string } | null;
  photo: string | null;
}

interface TeamSectionProps {
  teamMembers: TeamMember[];
  locale: string;
  title: string;
  subtitle: string;
}

export function TeamSection({
  teamMembers,
  locale,
  title,
  subtitle,
}: TeamSectionProps) {
  return (
    <section className="py-20 bg-court">
      <Container>
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-bold uppercase mb-6">
            {title}
          </h2>
          <p className="text-lg text-chalk/80 leading-relaxed">{subtitle}</p>
        </div>

        {teamMembers.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="text-center group">
                <div className="mb-4 relative">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full aspect-square rounded-2xl object-cover border-2 border-line group-hover:border-gold transition-colors"
                    />
                  ) : (
                    <div className="w-full aspect-square rounded-2xl bg-line flex items-center justify-center border-2 border-line group-hover:border-gold transition-colors">
                      <span className="text-4xl font-display font-bold text-chalk/40">
                        {member.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-chalk mb-1">{member.name}</h3>
                <p className="text-sm text-gold">
                  {member.role[locale as keyof typeof member.role]}
                </p>
                {member.bio && (
                  <p className="text-xs text-chalk/60 mt-2 line-clamp-3">
                    {member.bio[locale as keyof typeof member.bio]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
