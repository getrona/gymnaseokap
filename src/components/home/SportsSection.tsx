"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Link } from "@/i18n/routing";

interface Sport {
  slug: string;
  name: { fr: string; ht: string; en: string };
  shortDescription: { fr: string; ht: string; en: string };
  coverImage: string | null;
  icon: string | null;
  colorAccent: string | null;
}

interface SportsSectionProps {
  sports: Sport[];
  locale: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export function SportsSection({
  sports,
  locale,
  eyebrow,
  title,
  subtitle,
}: SportsSectionProps) {
  if (sports.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-night">
      <Container>
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sports.map((sport, index) => (
            <motion.div
              key={sport.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link href={`/sports/${sport.slug}`}>
                <div className="group relative bg-court rounded-2xl overflow-hidden border border-line hover:border-gold transition-all duration-300">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <div
                      className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{
                        backgroundImage: sport.coverImage
                          ? `url(${sport.coverImage})`
                          : "url(/public/placeholder/sport-generic.jpg)",
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-transparent" />

                    {/* Icon */}
                    {sport.icon && (
                      <div className="absolute top-4 right-4 text-4xl opacity-50 group-hover:opacity-100 transition-opacity">
                        {sport.icon}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3
                      className="text-xl font-display font-bold uppercase mb-2 group-hover:text-gold transition-colors"
                      style={{ color: sport.colorAccent || undefined }}
                    >
                      {sport.name[locale as keyof typeof sport.name]}
                    </h3>
                    <p className="text-sm text-chalk/70 line-clamp-2">
                      {sport.shortDescription[locale as keyof typeof sport.shortDescription]}
                    </p>
                  </div>

                  {/* Hover glow effect */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at center, ${sport.colorAccent || "#F5B700"} 0%, transparent 70%)`,
                    }}
                  />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
