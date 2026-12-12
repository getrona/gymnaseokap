"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { partnershipSchema, type PartnershipInput } from "@/lib/validators/support";
import { submitPartnership } from "@/app/actions/support";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import { Loader2, CheckCircle, Award } from "lucide-react";

interface PartnershipSectionProps {
  locale: string;
  translations: any;
}

const TIERS = [
  { id: "gold", icon: "🥇", color: "from-yellow-500/20 to-yellow-600/10" },
  { id: "silver", icon: "🥈", color: "from-gray-400/20 to-gray-500/10" },
  { id: "bronze", icon: "🥉", color: "from-orange-600/20 to-orange-700/10" },
] as const;

export default function PartnershipSection({ locale, translations: t }: PartnershipSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PartnershipInput>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      honeypot: "",
    },
  });

  const onSubmit = async (data: PartnershipInput) => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitPartnership(data);

    if (result.success) {
      setSuccess(true);
      reset();
    } else {
      setSubmitError(result.error || t("partnership.form.submitError"));
    }

    setIsSubmitting(false);
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/10 text-green-500 mb-4">
          <CheckCircle className="w-10 h-10" />
        </div>
        <h3 className="text-3xl font-bold text-chalk font-barlow uppercase">
          {t("partnership.success.title")}
        </h3>
        <p className="text-chalk/80 text-lg">{t("partnership.success.message")}</p>
        <Button variant="outline" onClick={() => setSuccess(false)}>
          {t("partnership.success.submitAnother")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <SectionHeading
        eyebrow={t("partnership.eyebrow")}
        title={t("partnership.title")}
        subtitle={t("partnership.subtitle")}
        align="center"
        theme="dark"
      />

      {/* Tier Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`bg-gradient-to-br ${tier.color} border border-gold/20 rounded-2xl p-8 text-center`}
          >
            <div className="text-5xl mb-4">{tier.icon}</div>
            <h3 className="text-2xl font-bold text-chalk mb-4 font-barlow uppercase">
              {t(`partnership.tiers.${tier.id}.name`)}
            </h3>
            <ul className="space-y-2 text-chalk/80 text-sm">
              {[1, 2, 3].map((i) => (
                <li key={i}>{t(`partnership.tiers.${tier.id}.benefit${i}`)}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Inquiry Form */}
      <div className="max-w-2xl mx-auto">
        <h3 className="text-2xl font-bold text-chalk mb-6 font-barlow uppercase text-center">
          {t("partnership.form.title")}
        </h3>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-court rounded-2xl p-8 space-y-6">
          <input type="text" {...register("honeypot")} className="hidden" tabIndex={-1} autoComplete="off" />

          <div>
            <label htmlFor="p-name" className="block text-sm font-semibold text-chalk mb-2">
              {t("partnership.form.name")} *
            </label>
            <input
              id="p-name"
              {...register("name")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
            {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="p-email" className="block text-sm font-semibold text-chalk mb-2">
              {t("partnership.form.email")} *
            </label>
            <input
              id="p-email"
              type="email"
              {...register("email")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
            {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="p-phone" className="block text-sm font-semibold text-chalk mb-2">
                {t("partnership.form.phone")}
              </label>
              <input
                id="p-phone"
                type="tel"
                {...register("phone")}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
              />
            </div>
            <div>
              <label htmlFor="p-organization" className="block text-sm font-semibold text-chalk mb-2">
                {t("partnership.form.organization")} *
              </label>
              <input
                id="p-organization"
                {...register("organization")}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
              />
              {errors.organization && <p className="mt-1 text-sm text-red-400">{errors.organization.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="p-tier" className="block text-sm font-semibold text-chalk mb-2">
              {t("partnership.form.tier")}
            </label>
            <select
              id="p-tier"
              {...register("tier")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            >
              <option value="">{t("partnership.form.tierPlaceholder")}</option>
              {TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {t(`partnership.tiers.${tier.id}.name`)}
                </option>
              ))}
              <option value="custom">{t("partnership.form.customTier")}</option>
            </select>
          </div>

          <div>
            <label htmlFor="p-message" className="block text-sm font-semibold text-chalk mb-2">
              {t("partnership.form.message")} *
            </label>
            <textarea
              id="p-message"
              {...register("message")}
              rows={5}
              placeholder={t("partnership.form.messagePlaceholder")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all resize-none"
            />
            {errors.message && <p className="mt-1 text-sm text-red-400">{errors.message.message}</p>}
          </div>

          {submitError && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{submitError}</p>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
            icon={isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : undefined}
          >
            {isSubmitting ? t("partnership.form.submitting") : t("partnership.form.submit")}
          </Button>
        </form>
      </div>
    </div>
  );
}
