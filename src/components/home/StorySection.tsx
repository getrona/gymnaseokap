import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/routing";

interface StorySectionProps {
  eyebrow: string;
  title: string;
  excerpt: string;
  ctaText: string;
}

export function StorySection({ eyebrow, title, excerpt, ctaText }: StorySectionProps) {
  return (
    <section className="py-20 bg-chalk text-night">
      <Container>
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <div className="relative rounded-2xl overflow-hidden">
            <img
              src="/public/placeholder/gym-history.jpg"
              alt="Histoire du gymnase"
              className="w-full h-[400px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-night/30 to-transparent" />
          </div>

          {/* Content */}
          <div>
            <p className="text-xs uppercase tracking-widest text-gold font-bold mb-3">
              {eyebrow}
            </p>
            <h2 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tight mb-6">
              {title}
            </h2>
            <p className="text-lg text-night/80 mb-8 leading-relaxed">
              {excerpt}
            </p>
            <Link href="/histoire">
              <Button variant="outline" className="border-night text-night hover:bg-night hover:text-chalk">
                {ctaText}
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
