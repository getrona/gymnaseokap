"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { media } from "@/db/schema";
import { Play } from "lucide-react";
import Lightbox from "./Lightbox";

type MediaItem = InferSelectModel<typeof media>;

interface GalleryGridProps {
  media: MediaItem[];
  locale: string;
}

export default function GalleryGrid({ media: items, locale }: GalleryGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <>
      {/* Masonry Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="break-inside-avoid relative group cursor-pointer"
            onClick={() => setLightboxIndex(index)}
          >
            <div className="relative overflow-hidden rounded-2xl bg-court">
              <img
                src={item.thumbnailUrl || item.url}
                alt={
                  item.caption
                    ? item.caption[locale as "fr" | "ht" | "en"]
                    : ""
                }
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
              />

              {/* Video overlay */}
              {item.type === "video" && (
                <div className="absolute inset-0 flex items-center justify-center bg-night/40 group-hover:bg-night/20 transition-colors">
                  <div className="w-16 h-16 rounded-full bg-gold/90 flex items-center justify-center">
                    <Play className="w-8 h-8 text-night fill-night ml-1" />
                  </div>
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                {item.caption && item.caption[locale as "fr" | "ht" | "en"] && (
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-chalk text-sm line-clamp-2">
                      {item.caption[locale as "fr" | "ht" | "en"]}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          items={items}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          locale={locale}
        />
      )}
    </>
  );
}
