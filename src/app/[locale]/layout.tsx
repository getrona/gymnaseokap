import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import AnnouncementBanner from "@/components/layout/AnnouncementBanner";
import { generateOrganizationJsonLd } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/dal/settings";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "fr" | "ht" | "en")) {
    notFound();
  }

  const [messages, settings] = await Promise.all([
    getMessages(),
    getSiteSettings(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateOrganizationJsonLd()),
        }}
      />
      <NextIntlClientProvider messages={messages}>
        <div className="flex min-h-screen flex-col">
          <AnnouncementBanner 
            locale={locale} 
            banner={settings.announcementBanner}
          />
          <Header />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </div>
      </NextIntlClientProvider>
    </>
  );
}
