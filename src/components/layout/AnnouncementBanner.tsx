"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

interface AnnouncementBannerProps {
  locale: string;
  banner: { fr: string; ht: string; en: string } | null;
}

export default function AnnouncementBanner({ locale, banner }: AnnouncementBannerProps) {
  const [isDismissed, setIsDismissed] = useState(true);

  useEffect(() => {
    if (!banner) {
      setIsDismissed(true);
      return;
    }

    const loc = locale as "fr" | "ht" | "en";
    const message = banner[loc] || banner.fr;
    
    if (!message) {
      setIsDismissed(true);
      return;
    }

    // Check if banner was dismissed
    const dismissed = localStorage.getItem("announcement-dismissed");
    if (dismissed !== message) {
      setIsDismissed(false);
    }
  }, [locale, banner]);

  const handleDismiss = () => {
    if (banner) {
      const loc = locale as "fr" | "ht" | "en";
      const message = banner[loc] || banner.fr;
      localStorage.setItem("announcement-dismissed", message);
      setIsDismissed(true);
    }
  };

  if (!banner || isDismissed) {
    return null;
  }

  const loc = locale as "fr" | "ht" | "en";
  const message = banner[loc] || banner.fr;

  if (!message) return null;

  return (
    <div className="bg-gold text-night py-3 px-4 relative z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <p className="text-sm font-medium flex-1 text-center md:text-left">
          {message}
        </p>
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 hover:bg-night/10 rounded transition-colors"
          aria-label="Fermer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
