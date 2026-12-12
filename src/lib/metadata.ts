import { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://gymnase-champ-de-mars.com";
const SITE_NAME = "Gymnase du Champ de Mars";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export function generateLocalizedMetadata({
  title,
  description,
  locale,
  path = "",
  image,
}: {
  title: string;
  description: string;
  locale: string;
  path?: string;
  image?: string;
}): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const ogImage = image || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        fr: `${SITE_URL}/fr${path}`,
        ht: `${SITE_URL}/ht${path}`,
        en: `${SITE_URL}/en${path}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: locale === "ht" ? "ht_HT" : locale === "en" ? "en_US" : "fr_FR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function generateOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    "@id": SITE_URL,
    name: SITE_NAME,
    alternateName: "Jimnaz Chanmas",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    image: DEFAULT_OG_IMAGE,
    description:
      "Gymnase communautaire de Cap-Haïtien offrant basketball, volleyball, football, tennis, boxe, kickboxing et taekwondo.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Champ de Mars",
      addressLocality: "Cap-Haïtien",
      addressCountry: "HT",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 19.7577,
      longitude: -72.2017,
    },
    sameAs: [],
    parentOrganization: {
      "@type": "Organization",
      name: "Comité de Modernisation du Gymnase du Champ de Mars",
    },
  };
}
