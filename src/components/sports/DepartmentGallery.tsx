"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { media } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Modal from "@/components/ui/Modal";
import { X } from "lucide-react";

type Media = InferSelectModel<typeof media>;

interface DepartmentGalleryProps {
  media: Media[];
  translations: any;
}

export default function DepartmentGallery({
  media,
  translations: t,
}: DepartmentGalleryProps) {
  const [lightboxMedia, setLightboxMedia] = useState<Media | null>(null);

  if (media.length === 0) return null;

  return (
    <section className="py-16 md:py-24 bg-night">
      <Container>
        <SectionHeading
          eyebrow={t("gallery.eyebrow")}
          title={t("gallery.title")}
          theme="dark"
        />

        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <button
              key={item.id}
              onClick={() => setLightboxMedia(item)}
              className="group relative aspect-square rounded-xl overflow-hidden bg-court"
            >
              {item.thumbnailUrl ? (
                <img
                  src={item.thumbnailUrl}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                <img
                  src={item.url}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              )}
              <div className="absolute inset-0 bg-night/0 group-hover:bg-night/20 transition-colors" />
            </button>
          ))}
        </div>
      </Container>

      {/* Lightbox */}
      <Modal
        isOpen={!!lightboxMedia}
        onClose={() => setLightboxMedia(null)}
        title=""
      >
        {lightboxMedia && (
          <div className="relative">
            <button
              onClick={() => setLightboxMedia(null)}
              className="absolute -top-12 right-0 p-2 rounded-full bg-court hover:bg-gold hover:text-night transition-colors text-chalk"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxMedia.url}
              alt=""
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
            {lightboxMedia.caption && (
              <p className="mt-4 text-chalk/80 text-center">
                {/* Use French as fallback for caption */}
                {typeof lightboxMedia.caption === "object"
                  ? lightboxMedia.caption.fr
                  : lightboxMedia.caption}
              </p>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
