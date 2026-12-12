"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { projects } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import { Share2, MessageCircle, Check, Copy } from "lucide-react";

type Project = InferSelectModel<typeof projects>;

interface ProjectShareProps {
  project: Project;
  locale: string;
  translations: any;
  url: string;
}

// Facebook icon
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

// X/Twitter icon
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function ProjectShare({
  project,
  locale,
  translations: t,
  url,
}: ProjectShareProps) {
  const [copied, setCopied] = useState(false);
  const loc = locale as "fr" | "ht" | "en";
  const title = project.title[loc] || project.title.fr;
  const summary = project.summary[loc] || project.summary.fr;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const shareUrls = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  };

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("share.eyebrow")}
          title={t("share.title")}
          subtitle={t("share.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-12 max-w-2xl mx-auto">
          <div className="flex flex-wrap justify-center gap-4">
            {/* WhatsApp */}
            <Button
              variant="outline"
              size="lg"
              href={shareUrls.whatsapp}
              external
              icon={<MessageCircle className="w-5 h-5" />}
            >
              WhatsApp
            </Button>

            {/* Facebook */}
            <Button
              variant="outline"
              size="lg"
              href={shareUrls.facebook}
              external
              icon={<FacebookIcon className="w-5 h-5" />}
            >
              Facebook
            </Button>

            {/* X/Twitter */}
            <Button
              variant="outline"
              size="lg"
              href={shareUrls.x}
              external
              icon={<XIcon className="w-5 h-5" />}
            >
              X
            </Button>

            {/* Copy Link */}
            <Button
              variant="outline"
              size="lg"
              onClick={handleCopyLink}
              icon={
                copied ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )
              }
            >
              {copied ? t("share.copied") : t("share.copyLink")}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
