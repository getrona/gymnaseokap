import { db } from "@/db";
import { siteSettings } from "@/db/schema";

// ============================================================================
// PUBLIC ACCESS (no auth required)
// ============================================================================

export async function getSiteSettings() {
  const settings = await db.query.siteSettings.findFirst();
  
  // Return defaults if no settings exist yet
  if (!settings) {
    return {
      id: "default",
      createdAt: new Date(),
      updatedAt: new Date(),
      heroTitle: { fr: "Gymnase du Champ de Mars", ht: "Jimnaz Chanmas", en: "Gymnase du Champ de Mars" },
      heroSubtitle: { fr: "", ht: "", en: "" },
      missionStatement: { fr: "", ht: "", en: "" },
      yearsServing: null,
      sportsCount: 0,
      athletesCount: null,
      volunteersCount: null,
      donationPaypal: null,
      donationGofundme: null,
      donationZeffy: null,
      donationCardLink: null,
      donationMoncashNumber: null,
      donationNatcashNumber: null,
      donationBankDetails: null,
      contactEmail: null,
      contactPhone: null,
      contactWhatsapp: null,
      contactAddress: null,
      socialFacebook: null,
      socialInstagram: null,
      socialTwitter: null,
      socialYoutube: null,
      announcementBanner: null,
      requirePostApproval: true,
    };
  }
  
  return settings;
}
