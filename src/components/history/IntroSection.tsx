import { Container } from "@/components/ui/Container";

interface IntroSectionProps {
  content: string;
}

export function IntroSection({ content }: IntroSectionProps) {
  return (
    <section className="py-20 bg-night">
      <Container>
        <div className="max-w-3xl mx-auto">
          <div className="prose prose-invert prose-lg max-w-none">
            <div className="text-xl leading-relaxed text-chalk/90 space-y-6">
              {content.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
