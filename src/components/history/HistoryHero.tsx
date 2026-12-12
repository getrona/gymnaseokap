"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Container } from "@/components/ui/Container";

interface HistoryHeroProps {
  title: string;
}

export function HistoryHero({ title }: HistoryHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const saturation = useTransform(scrollYProgress, [0, 0.5], [0, 100]);

  useEffect(() => {
    setPrefersReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  return (
    <section ref={ref} className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image with Sepia to Color Effect */}
      <div className="absolute inset-0">
        {prefersReducedMotion ? (
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: "url(/public/placeholder/history-hero.jpg)",
            }}
          />
        ) : (
          <motion.div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: "url(/public/placeholder/history-hero.jpg)",
              filter: `saturate(${saturation}%)`,
            }}
          />
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-night/60 via-night/40 to-night/80" />
      </div>

      {/* Content */}
      <Container className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto text-center"
        >
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-bold uppercase tracking-tight">
            {title}
          </h1>
        </motion.div>
      </Container>
    </section>
  );
}
