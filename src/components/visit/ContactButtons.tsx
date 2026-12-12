import type { InferSelectModel } from "drizzle-orm";
import { siteSettings } from "@/db/schema";
import { Phone, Mail, MessageCircle } from "lucide-react";

type Settings = InferSelectModel<typeof siteSettings>;

interface ContactButtonsProps {
  settings: Settings;
  locale: string;
}

export default function ContactButtons({ settings, locale }: ContactButtonsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {settings.contactWhatsapp && (
        <a
          href={`https://wa.me/${settings.contactWhatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gold text-night rounded-lg font-semibold hover:bg-gold/90 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          WhatsApp
        </a>
      )}
      {settings.contactPhone && (
        <a
          href={`tel:${settings.contactPhone}`}
          className="inline-flex items-center gap-2 px-6 py-3 bg-court border border-line text-chalk rounded-lg font-semibold hover:border-gold transition-colors"
        >
          <Phone className="w-5 h-5" />
          {settings.contactPhone}
        </a>
      )}
      {settings.contactEmail && (
        <a
          href={`mailto:${settings.contactEmail}`}
          className="inline-flex items-center gap-2 px-6 py-3 bg-court border border-line text-chalk rounded-lg font-semibold hover:border-gold transition-colors"
        >
          <Mail className="w-5 h-5" />
          Email
        </a>
      )}
    </div>
  );
}
