import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  weight: ["700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Gymnase du Champ de Mars - Cap-Haïtien",
    template: "%s | Gymnase du Champ de Mars",
  },
  description:
    "Site officiel du Gymnase du Champ de Mars à Cap-Haïtien, Haïti. Découvrez notre histoire, nos sports, et soutenez le Projet Lumière.",
  keywords: [
    "gymnase",
    "Cap-Haïtien",
    "Haïti",
    "sport",
    "basketball",
    "volleyball",
    "football",
    "tennis",
    "boxe",
    "taekwondo",
    "Champ de Mars",
    "Projet Lumière",
  ],
  authors: [{ name: "Gymnase du Champ de Mars" }],
  creator: "Gymnase du Champ de Mars",
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
