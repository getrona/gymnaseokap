import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";

interface Testimonial {
  name: string;
  role: { fr: string; ht: string; en: string } | null;
  quote: { fr: string; ht: string; en: string };
  photo: string | null;
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  locale: string;
  title: string;
}

export function TestimonialsSection({
  testimonials,
  locale,
  title,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-chalk text-night">
      <Container>
        <h2 className="text-4xl md:text-5xl font-display font-bold uppercase text-center mb-16">
          {title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card
              key={index}
              className="bg-white border-line/20 hover:border-gold transition-colors p-8"
            >
              {/* Quote */}
              <div className="mb-6">
                <div className="text-5xl text-gold font-serif leading-none mb-4">&ldquo;</div>
                <p className="text-night/80 italic leading-relaxed">
                  {testimonial.quote[locale as keyof typeof testimonial.quote]}
                </p>
              </div>

              {/* Author */}
              <div className="flex items-center gap-4">
                {testimonial.photo && (
                  <img
                    src={testimonial.photo}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold text-night">{testimonial.name}</p>
                  {testimonial.role && (
                    <p className="text-sm text-night/60">
                      {testimonial.role[locale as keyof typeof testimonial.role]}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
