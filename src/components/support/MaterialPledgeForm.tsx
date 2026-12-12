"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  materialPledgeSchema,
  type MaterialPledgeInput,
} from "@/lib/validators/support";
import { submitMaterialPledge } from "@/app/actions/support";
import Button from "@/components/ui/Button";
import { Loader2, CheckCircle } from "lucide-react";
import ProjectShare from "@/components/projects/ProjectShare";

interface MaterialPledgeFormProps {
  locale: string;
  translations: any;
  prefilledNeedId?: string;
  prefilledProjectId?: string;
}

const ITEM_TYPES = [
  "solar_panels",
  "batteries",
  "inverters",
  "lighting",
  "cables",
  "sports_equipment",
  "other",
] as const;

export default function MaterialPledgeForm({
  locale,
  translations: t,
  prefilledNeedId,
  prefilledProjectId,
}: MaterialPledgeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(materialPledgeSchema),
    defaultValues: {
      needId: prefilledNeedId,
      projectId: prefilledProjectId,
      isAnonymous: false,
      showPublicly: true,
      honeypot: "",
      quantity: 1,
    },
  });

  const onSubmit = async (data: MaterialPledgeInput) => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitMaterialPledge(data);

    if (result.success) {
      setSuccess(true);
      reset();
    } else {
      setSubmitError(
        result.error || t("material.form.submitError")
      );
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
          {t("material.success.title")}
        </h3>
        <p className="text-chalk/80 text-lg">{t("material.success.message")}</p>
        <div className="pt-6">
          <p className="text-chalk/70 mb-4">{t("material.success.sharePrompt")}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              variant="outline"
              onClick={() => setSuccess(false)}
            >
              {t("material.success.submitAnother")}
            </Button>
            <Button variant="primary" href={`/${locale}/projets/projet-lumiere`}>
              {t("material.success.viewProject")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto">
      <div className="bg-court rounded-2xl p-8 space-y-6">
        {/* Honeypot */}
        <input
          type="text"
          {...register("honeypot")}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-chalk mb-2">
            {t("material.form.name")} *
          </label>
          <input
            id="name"
            {...register("name")}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-chalk mb-2">
            {t("material.form.email")} *
          </label>
          <input
            id="email"
            type="email"
            {...register("email")}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
          )}
        </div>

        {/* Phone/WhatsApp */}
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-chalk mb-2">
            {t("material.form.phone")}
          </label>
          <input
            id="phone"
            type="tel"
            {...register("phone")}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
          />
        </div>

        {/* Country & Organization */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="country" className="block text-sm font-semibold text-chalk mb-2">
              {t("material.form.country")}
            </label>
            <input
              id="country"
              {...register("country")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
          </div>
          <div>
            <label htmlFor="organization" className="block text-sm font-semibold text-chalk mb-2">
              {t("material.form.organization")}
            </label>
            <input
              id="organization"
              {...register("organization")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
          </div>
        </div>

        {/* Item Type & Quantity */}
        <div className="grid md:grid-cols-[1fr,auto] gap-6">
          <div>
            <label htmlFor="itemType" className="block text-sm font-semibold text-chalk mb-2">
              {t("material.form.itemType")} *
            </label>
            <select
              id="itemType"
              {...register("itemType")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            >
              {ITEM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`material.itemTypes.${type}`)}
                </option>
              ))}
            </select>
            {errors.itemType && (
              <p className="mt-1 text-sm text-red-400">{errors.itemType.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="quantity" className="block text-sm font-semibold text-chalk mb-2">
              {t("material.form.quantity")} *
            </label>
            <input
              id="quantity"
              type="number"
              min="1"
              {...register("quantity", { valueAsNumber: true })}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
            {errors.quantity && (
              <p className="mt-1 text-sm text-red-400">{errors.quantity.message}</p>
            )}
          </div>
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="block text-sm font-semibold text-chalk mb-2">
            {t("material.form.message")}
          </label>
          <textarea
            id="message"
            {...register("message")}
            rows={4}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all resize-none"
          />
        </div>

        {/* Toggles */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register("isAnonymous")}
              className="w-5 h-5 rounded bg-night border-line text-gold focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-court"
            />
            <span className="text-chalk">{t("material.form.anonymous")}</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register("showPublicly")}
              className="w-5 h-5 rounded bg-night border-line text-gold focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-court"
            />
            <span className="text-chalk">{t("material.form.showPublicly")}</span>
          </label>
        </div>

        {/* Submit Error */}
        {submitError && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{submitError}</p>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
          icon={
            isSubmitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : undefined
          }
        >
          {isSubmitting ? t("material.form.submitting") : t("material.form.submit")}
        </Button>
      </div>
    </form>
  );
}
