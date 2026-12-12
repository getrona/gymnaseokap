"use client";

import { useEffect, useCallback, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";

interface MediaItem {
  id: string;
  type: "photo" | "video";
  url: string;
  externalUrl?: string | null;
  caption?: { fr: string; ht: string; en: string } | null;
}

interface LightboxProps {
  items: MediaItem[];
  initialIndex: number;
  onClose: () => void;
  locale: string;
}

export default function Lightbox({
  items,
  initialIndex,
  onClose,
  locale,
}: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const currentItem = items[currentIndex];
  const loc = locale as "fr" | "ht" | "en";

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose, goNext, goPrev]);

  // Handle swipe on touch devices
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      // Swipe left
      goNext();
    }

    if (touchStart - touchEnd < -75) {
      // Swipe right
      goPrev();
    }
  };

  if (!isClient) return null;

  const lightboxContent = (
    <div
      className="fixed inset-0 z-50 bg-night/95 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 rounded-full bg-court/80 hover:bg-court text-chalk transition-colors"
        aria-label="Close"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Navigation */}
      {items.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-court/80 hover:bg-court text-chalk transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-court/80 hover:bg-court text-chalk transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Counter */}
      <div className="absolute top-4 left-4 z-50 px-4 py-2 rounded-full bg-court/80 text-chalk text-sm font-medium">
        {currentIndex + 1} / {items.length}
      </div>

      {/* Media content */}
      <div
        className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center p-8"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {currentItem.type === "photo" ? (
          <img
            src={currentItem.url}
            alt={currentItem.caption?.[loc] || ""}
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        ) : currentItem.externalUrl ? (
          // YouTube embed
          <div className="aspect-video w-full max-w-4xl">
            <iframe
              src={currentItem.externalUrl.replace("watch?v=", "embed/")}
              className="w-full h-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          // Direct video
          <video
            src={currentItem.url}
            controls
            className="max-w-full max-h-full rounded-lg"
          />
        )}

        {/* Caption */}
        {currentItem.caption && currentItem.caption[loc] && (
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-night/90 to-transparent">
            <p className="text-chalk text-center max-w-2xl mx-auto">
              {currentItem.caption[loc]}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(lightboxContent, document.body);
}
