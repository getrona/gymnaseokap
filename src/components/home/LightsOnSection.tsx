"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Link } from "@/i18n/routing";
import { Container } from "@/components/ui/Container";

interface LightsOnSectionProps {
  title: string;
  description: string;
  goalMinor: number;
  raisedMinor: number;
  currency: string;
  ctaText: string;
}

export function LightsOnSection({
  title,
  description,
  goalMinor,
  raisedMinor,
  currency,
  ctaText,
}: LightsOnSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const brightness = useTransform(scrollYProgress, [0.2, 0.6], [0.3, 1]);
  const glowOpacity = useTransform(scrollYProgress, [0.2, 0.6], [0, 0.8]);

  useEffect(() => {
    setPrefersReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const percentage = goalMinor > 0 ? (raisedMinor / goalMinor) * 100 : 0;
  const formattedRaised = formatCurrency(raisedMinor, currency);
  const formattedGoal = formatCurrency(goalMinor, currency);

  if (prefersReducedMotion) {
    // Side-by-side fallback for reduced motion
    return (
      <section ref={ref} className="py-20 bg-court">
        <Container>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src="/public/placeholder/gym-dark.jpg"
                alt="Gymnase dans l'obscurité"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-night/50">
                <p className="text-chalk/70 font-semibold">Aujourd&apos;hui</p>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src="/public/placeholder/gym-lit.jpg"
                alt="Gymnase éclairé"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-gold font-semibold">Demain</p>
              </div>
            </div>
          </div>
          <div className="mt-12 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl font-display font-bold uppercase mb-4">
              {title}
            </h2>
            <p className="text-lg text-chalk/70 mb-8">{description}</p>
            {goalMinor > 0 && (
              <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                  <span>{formattedRaised} levés</span>
                  <span>Objectif: {formattedGoal}</span>
                </div>
                <ProgressBar value={raisedMinor} max={goalMinor} />
                <p className="text-xs text-chalk/50 mt-2">
                  {percentage.toFixed(1)}% atteint
                </p>
              </div>
            )}
            <Link href="/projets/projet-lumiere">
              <Button size="lg">{ctaText}</Button>
            </Link>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative py-32 bg-court overflow-hidden">
      <Container>
        {/* Animated gym image */}
        <div className="relative max-w-4xl mx-auto mb-12 rounded-2xl overflow-hidden">
          <motion.div
            style={{ filter: `brightness(${brightness})` }}
            className="relative"
          >
            <img
              src="/public/placeholder/gym-dark.jpg"
              alt="Gymnase"
              className="w-full h-[400px] object-cover"
            />
            {/* Light beams overlay */}
            <motion.div
              style={{ opacity: glowOpacity }}
              className="absolute inset-0 bg-gradient-radial from-glow/30 via-gold/10 to-transparent pointer-events-none"
            />
          </motion.div>
        </div>

        {/* Content */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-display font-bold uppercase mb-6">
            {title}
          </h2>
          <p className="text-xl text-chalk/80 mb-10">{description}</p>

          {goalMinor > 0 && (
            <div className="mb-10">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-gold font-semibold">{formattedRaised} levés</span>
                <span className="text-chalk/60">Objectif: {formattedGoal}</span>
              </div>
              <ProgressBar value={raisedMinor} max={goalMinor} className="h-3" />
              <p className="text-sm text-chalk/50 mt-3">
                {percentage.toFixed(1)}% de l&apos;objectif atteint
              </p>
            </div>
          )}

          <Link href="/projets/projet-lumiere">
            <Button size="lg">{ctaText}</Button>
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
