"use client";

import { useEffect, useState } from "react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

interface ProjectSolutionProps {
  locale: string;
  translations: any;
}

export default function ProjectSolution({
  locale,
  translations: t,
}: ProjectSolutionProps) {
  const [flow, setFlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setFlow(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("solution.eyebrow")}
          title={t("solution.title")}
          align="center"
          theme="dark"
        />

        {/* Energy Flow Diagram */}
        <div className="mt-16 max-w-4xl mx-auto">
          <svg
            viewBox="0 0 800 300"
            className="w-full h-auto"
            style={{ filter: "drop-shadow(0 0 20px rgba(245, 183, 0, 0.3))" }}
          >
            {/* Sun */}
            <g>
              <circle cx="80" cy="150" r="40" fill="#FFD700" opacity="0.9" />
              <text
                x="80"
                y="220"
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="14"
                fontWeight="600"
              >
                {t("solution.diagram.sun")}
              </text>
            </g>

            {/* Flow line 1 */}
            <line
              x1="120"
              y1="150"
              x2="200"
              y2="150"
              stroke="#F5B700"
              strokeWidth="3"
              strokeDasharray={flow ? "0" : "10 10"}
              opacity={flow ? "1" : "0.3"}
              className="transition-all duration-1000"
            >
              {flow && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="-20"
                  dur="1s"
                  repeatCount="indefinite"
                />
              )}
            </line>

            {/* Solar Panels */}
            <g>
              <rect
                x="200"
                y="120"
                width="80"
                height="60"
                fill="#1F2A40"
                stroke="#F5B700"
                strokeWidth="2"
                rx="4"
              />
              <line x1="210" y1="120" x2="210" y2="180" stroke="#F5B700" />
              <line x1="230" y1="120" x2="230" y2="180" stroke="#F5B700" />
              <line x1="250" y1="120" x2="250" y2="180" stroke="#F5B700" />
              <line x1="270" y1="120" x2="270" y2="180" stroke="#F5B700" />
              <text
                x="240"
                y="220"
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="14"
                fontWeight="600"
              >
                {t("solution.diagram.panels")}
              </text>
            </g>

            {/* Flow line 2 */}
            <line
              x1="280"
              y1="150"
              x2="360"
              y2="150"
              stroke="#F5B700"
              strokeWidth="3"
              opacity={flow ? "1" : "0.3"}
              className="transition-all duration-1000"
            >
              {flow && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="-20"
                  dur="1s"
                  repeatCount="indefinite"
                />
              )}
            </line>

            {/* Inverter */}
            <g>
              <rect
                x="360"
                y="130"
                width="60"
                height="40"
                fill="#1F2A40"
                stroke="#F5B700"
                strokeWidth="2"
                rx="4"
              />
              <circle cx="390" cy="150" r="8" fill="#F5B700" />
              <text
                x="390"
                y="220"
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="14"
                fontWeight="600"
              >
                {t("solution.diagram.inverter")}
              </text>
            </g>

            {/* Flow line 3 */}
            <line
              x1="420"
              y1="150"
              x2="500"
              y2="150"
              stroke="#F5B700"
              strokeWidth="3"
              opacity={flow ? "1" : "0.3"}
              className="transition-all duration-1000"
            >
              {flow && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="-20"
                  dur="1s"
                  repeatCount="indefinite"
                />
              )}
            </line>

            {/* Batteries */}
            <g>
              <rect
                x="500"
                y="125"
                width="30"
                height="50"
                fill="#1F2A40"
                stroke="#F5B700"
                strokeWidth="2"
                rx="2"
              />
              <rect x="505" y="120" width="20" height="5" fill="#F5B700" />
              <rect
                x="540"
                y="125"
                width="30"
                height="50"
                fill="#1F2A40"
                stroke="#F5B700"
                strokeWidth="2"
                rx="2"
              />
              <rect x="545" y="120" width="20" height="5" fill="#F5B700" />
              <text
                x="535"
                y="220"
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="14"
                fontWeight="600"
              >
                {t("solution.diagram.batteries")}
              </text>
            </g>

            {/* Flow line 4 */}
            <line
              x1="570"
              y1="150"
              x2="650"
              y2="150"
              stroke="#F5B700"
              strokeWidth="3"
              opacity={flow ? "1" : "0.3"}
              className="transition-all duration-1000"
            >
              {flow && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="-20"
                  dur="1s"
                  repeatCount="indefinite"
                />
              )}
            </line>

            {/* LED Lights */}
            <g>
              <circle cx="690" cy="150" r="30" fill="none" stroke="#F5B700" strokeWidth="2" />
              <circle
                cx="690"
                cy="150"
                r="20"
                fill="#FFE8A3"
                opacity={flow ? "0.8" : "0.3"}
                className="transition-opacity duration-1000"
              >
                {flow && (
                  <animate
                    attributeName="opacity"
                    values="0.8;1;0.8"
                    dur="2s"
                    repeatCount="indefinite"
                  />
                )}
              </circle>
              <text
                x="690"
                y="220"
                textAnchor="middle"
                fill="#F4F1EA"
                fontSize="14"
                fontWeight="600"
              >
                {t("solution.diagram.lights")}
              </text>
            </g>
          </svg>
        </div>

        {/* Why Solar text */}
        <div className="mt-12 max-w-2xl mx-auto text-center">
          <h3 className="text-2xl font-bold text-gold mb-4 font-barlow uppercase">
            {t("solution.whySolar.title")}
          </h3>
          <p className="text-chalk/80 leading-relaxed">
            {t("solution.whySolar.text")}
          </p>
        </div>
      </Container>
    </section>
  );
}
