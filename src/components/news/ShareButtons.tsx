"use client";

import { useState } from "react";
import { Share2, Check, ExternalLink } from "lucide-react";

interface ShareButtonsProps {
  title: string;
  locale: string;
}

export default function ShareButtons({ title, locale }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const shareToFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "width=600,height=400"
    );
  };

  const shareToTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      "_blank",
      "width=600,height=400"
    );
  };

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      "_blank",
      "width=600,height=400"
    );
  };

  return (
    <div className="flex items-center gap-4">
      <span className="text-chalk/60 text-sm font-medium">Partager:</span>
      <div className="flex items-center gap-2">
        <button
          onClick={handleCopyLink}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-court hover:bg-gold/20 text-chalk hover:text-gold transition-colors text-sm font-medium"
          title="Copier le lien"
        >
          {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          {copied ? "Copié" : "Copier"}
        </button>
        <button
          onClick={shareToFacebook}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-court hover:bg-gold/20 text-chalk hover:text-gold transition-colors text-sm font-medium"
          title="Partager sur Facebook"
        >
          <ExternalLink className="w-4 h-4" />
          Facebook
        </button>
        <button
          onClick={shareToTwitter}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-court hover:bg-gold/20 text-chalk hover:text-gold transition-colors text-sm font-medium"
          title="Partager sur Twitter"
        >
          <ExternalLink className="w-4 h-4" />
          Twitter
        </button>
        <button
          onClick={shareToLinkedIn}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-court hover:bg-gold/20 text-chalk hover:text-gold transition-colors text-sm font-medium"
          title="Partager sur LinkedIn"
        >
          <ExternalLink className="w-4 h-4" />
          LinkedIn
        </button>
      </div>
    </div>
  );
}
