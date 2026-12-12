"use client";

import { useState } from "react";
import type { InferSelectModel } from "drizzle-orm";
import { siteSettings, projects } from "@/db/schema";
import Button from "@/components/ui/Button";
import { ExternalLink, Copy, Check, ChevronDown, ChevronUp, TrendingUp } from "lucide-react";
import Link from "next/link";

type Settings = InferSelectModel<typeof siteSettings>;
type Project = InferSelectModel<typeof projects> | null | undefined;

interface DonationMethodsProps {
  settings: Settings;
  locale: string;
  translations: any;
  featuredProject: Project | undefined;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="p-2 rounded-lg bg-court hover:bg-gold hover:text-night transition-colors"
      aria-label="Copy"
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

function QRCodePlaceholder({ label }: { label: string }) {
  return (
    <div className="w-32 h-32 bg-chalk rounded-lg flex items-center justify-center text-xs text-night/50">
      QR {label}
    </div>
  );
}

export default function DonationMethods({
  settings,
  locale,
  translations: t,
  featuredProject,
}: DonationMethodsProps) {
  const [bankDetailsOpen, setBankDetailsOpen] = useState(false);
  const loc = locale as "fr" | "ht" | "en";

  const hasInternational =
    settings.donationPaypal ||
    settings.donationGofundme ||
    settings.donationZeffy ||
    settings.donationCardLink;

  const hasLocal =
    settings.donationMoncashNumber || settings.donationNatcashNumber;

  const hasBankDetails = settings.donationBankDetails;

  if (!hasInternational && !hasLocal && !hasBankDetails) {
    return (
      <div className="text-center py-16">
        <p className="text-chalk/60">{t("donate.noMethodsAvailable")}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* International Methods */}
      {hasInternational && (
        <div>
          <h3 className="text-2xl font-bold text-chalk mb-6 font-barlow uppercase text-center">
            {t("donate.international")}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {settings.donationPaypal && (
              <Button
                variant="primary"
                size="lg"
                href={settings.donationPaypal}
                external
                icon={<ExternalLink className="w-5 h-5" />}
                className="w-full"
              >
                PayPal
              </Button>
            )}
            {settings.donationGofundme && (
              <Button
                variant="primary"
                size="lg"
                href={settings.donationGofundme}
                external
                icon={<ExternalLink className="w-5 h-5" />}
                className="w-full"
              >
                GoFundMe
              </Button>
            )}
            {settings.donationZeffy && (
              <Button
                variant="primary"
                size="lg"
                href={settings.donationZeffy}
                external
                icon={<ExternalLink className="w-5 h-5" />}
                className="w-full"
              >
                Zeffy
              </Button>
            )}
            {settings.donationCardLink && (
              <Button
                variant="primary"
                size="lg"
                href={settings.donationCardLink}
                external
                icon={<ExternalLink className="w-5 h-5" />}
                className="w-full"
              >
                {t("donate.cardLink")}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Local Methods */}
      {hasLocal && (
        <div>
          <h3 className="text-2xl font-bold text-chalk mb-6 font-barlow uppercase text-center">
            {t("donate.local")}
          </h3>
          <div className="grid gap-6 md:grid-cols-2">
            {settings.donationMoncashNumber && (
              <div className="bg-court rounded-2xl p-6 text-center">
                <h4 className="text-xl font-bold text-gold mb-4 uppercase font-barlow">
                  MonCash
                </h4>
                <div className="mb-4">
                  <QRCodePlaceholder label="MonCash" />
                </div>
                <div className="flex items-center justify-center gap-2 bg-night px-4 py-3 rounded-lg">
                  <code className="text-chalk font-mono">
                    {settings.donationMoncashNumber}
                  </code>
                  <CopyButton text={settings.donationMoncashNumber} />
                </div>
              </div>
            )}
            {settings.donationNatcashNumber && (
              <div className="bg-court rounded-2xl p-6 text-center">
                <h4 className="text-xl font-bold text-gold mb-4 uppercase font-barlow">
                  Natcash
                </h4>
                <div className="mb-4">
                  <QRCodePlaceholder label="Natcash" />
                </div>
                <div className="flex items-center justify-center gap-2 bg-night px-4 py-3 rounded-lg">
                  <code className="text-chalk font-mono">
                    {settings.donationNatcashNumber}
                  </code>
                  <CopyButton text={settings.donationNatcashNumber} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bank Details */}
      {hasBankDetails && (
        <div>
          <button
            onClick={() => setBankDetailsOpen(!bankDetailsOpen)}
            className="w-full bg-court rounded-2xl p-6 hover:ring-2 ring-gold/30 transition-all"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-chalk font-barlow uppercase">
                {t("donate.bankDetails")}
              </h3>
              {bankDetailsOpen ? (
                <ChevronUp className="w-6 h-6 text-gold" />
              ) : (
                <ChevronDown className="w-6 h-6 text-gold" />
              )}
            </div>
          </button>
          {bankDetailsOpen && hasBankDetails && settings.donationBankDetails && (
            <div className="mt-4 bg-court rounded-2xl p-6">
              <div
                className="text-chalk/90 whitespace-pre-wrap"
                dangerouslySetInnerHTML={{
                  __html:
                    settings.donationBankDetails[loc] ||
                    settings.donationBankDetails.fr,
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Where Your Money Goes */}
      {featuredProject && (
        <div className="bg-gradient-to-br from-gold/10 to-gold/5 border border-gold/30 rounded-2xl p-8 text-center">
          <TrendingUp className="w-12 h-12 text-gold mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-chalk mb-3 font-barlow uppercase">
            {t("donate.whereMoneyGoes.title")}
          </h3>
          <p className="text-chalk/80 mb-6">{t("donate.whereMoneyGoes.text")}</p>
          <Link
            href={`/${locale}/projets/${featuredProject.slug}#transparence`}
            className="inline-flex items-center gap-2 text-gold font-semibold hover:underline"
          >
            {t("donate.whereMoneyGoes.link")}
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
