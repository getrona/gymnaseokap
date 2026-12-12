"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { faqs } from "@/db/schema";
import { ChevronDown } from "lucide-react";

type Faq = InferSelectModel<typeof faqs>;

interface FaqAccordionProps {
  faqs: Faq[];
  locale: string;
}

export default function FaqAccordion({ faqs, locale }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const loc = locale as "fr" | "ht" | "en";

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="bg-court rounded-2xl overflow-hidden border border-line"
          >
            <button
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-line/30 transition-colors"
            >
              <span className="font-semibold text-chalk">
                {faq.question[loc] || faq.question.fr}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-gold flex-shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 py-4 border-t border-line">
                <p className="text-chalk/80 leading-relaxed">
                  {faq.answer[loc] || faq.answer.fr}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
