"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { Modal } from "@/components/ui/Modal";

interface TimelineEvent {
  year: number;
  title: { fr: string; ht: string; en: string };
  body: { fr: string; ht: string; en: string };
  image: string | null;
}

interface TimelineProps {
  events: TimelineEvent[];
  locale: string;
  title: string;
}

export function Timeline({ events, locale, title }: TimelineProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.1 });

  if (events.length === 0) {
    return null;
  }

  return (
    <section ref={ref} className="py-20 bg-night">
      <Container>
        <h2 className="text-4xl md:text-5xl font-display font-bold uppercase text-center mb-16">
          {title}
        </h2>

        <div className="relative max-w-4xl mx-auto">
          {/* Timeline line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-line hidden md:block">
            <motion.div
              initial={{ height: "0%" }}
              animate={isInView ? { height: "100%" } : { height: "0%" }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute top-0 left-0 w-full bg-gold origin-top"
            />
          </div>

          {/* Mobile timeline line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-line md:hidden">
            <motion.div
              initial={{ height: "0%" }}
              animate={isInView ? { height: "100%" } : { height: "0%" }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute top-0 left-0 w-full bg-gold origin-top"
            />
          </div>

          {/* Events */}
          <div className="space-y-16">
            {events.map((event, index) => {
              const isLeft = index % 2 === 0;
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className={`relative flex items-start gap-8 ${
                    isLeft ? "md:flex-row" : "md:flex-row-reverse"
                  } flex-row`}
                >
                  {/* Year marker */}
                  <div className="flex-shrink-0 w-16 md:w-auto">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-gold flex items-center justify-center font-display font-bold text-night border-4 border-night">
                        {event.year}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className={`flex-1 ${isLeft ? "md:text-right" : "md:text-left"} text-left`}>
                    <div className="bg-court rounded-2xl p-6 border border-line hover:border-gold transition-colors">
                      <h3 className="text-2xl font-display font-bold uppercase mb-3 text-gold">
                        {event.title[locale as keyof typeof event.title]}
                      </h3>
                      <p className="text-chalk/80 leading-relaxed mb-4">
                        {event.body[locale as keyof typeof event.body]}
                      </p>
                      {event.image && (
                        <button
                          onClick={() => setSelectedImage(event.image)}
                          className="inline-block mt-2"
                        >
                          <img
                            src={event.image}
                            alt=""
                            className="w-full max-w-sm rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Spacer for alignment on desktop */}
                  <div className="hidden md:block flex-1" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </Container>

      {/* Lightbox */}
      <Modal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        className="max-w-4xl"
      >
        {selectedImage && (
          <img
            src={selectedImage}
            alt=""
            className="w-full h-auto rounded-lg"
          />
        )}
      </Modal>
    </section>
  );
}
