import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Link } from "@/i18n/routing";

interface ClosingCtaSectionProps {
  title: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
}

export function ClosingCtaSection({
  title,
  description,
  primaryCta,
  secondaryCta,
}: ClosingCtaSectionProps) {
  return (
    <section className="py-24 bg-gradient-to-b from-night to-court">
      <Container>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-display font-bold uppercase mb-6">
            {title}
          </h2>
          <p className="text-lg text-chalk/80 mb-10">{description}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/soutenir">
              <Button size="lg" className="w-full sm:w-auto">
                {primaryCta}
              </Button>
            </Link>
            <Link href="/visiter">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                {secondaryCta}
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
