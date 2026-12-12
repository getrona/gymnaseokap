"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { volunteerSchema, type VolunteerInput } from "@/lib/validators/support";
import { submitVolunteer } from "@/app/actions/support";
import Button from "@/components/ui/Button";
import { Loader2, CheckCircle } from "lucide-react";

interface VolunteerFormProps {
  locale: string;
  translations: any;
}

const SKILLS = [
  "electrician",
  "engineer",
  "coach",
  "photographer",
  "communication",
  "other",
] as const;

export default function VolunteerForm({ locale, translations: t }: VolunteerFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<VolunteerInput>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: {
      honeypot: "",
      skills: [],
    },
  });

  const toggleSkill = (skill: string) => {
    const newSkills = selectedSkills.includes(skill)
      ? selectedSkills.filter((s) => s !== skill)
      : [...selectedSkills, skill];
    setSelectedSkills(newSkills);
    setValue("skills", newSkills);
  };

  const onSubmit = async (data: VolunteerInput) => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitVolunteer(data);

    if (result.success) {
      setSuccess(true);
      reset();
      setSelectedSkills([]);
    } else {
      setSubmitError(result.error || t("volunteer.form.submitError"));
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
          {t("volunteer.success.title")}
        </h3>
        <p className="text-chalk/80 text-lg">{t("volunteer.success.message")}</p>
        <Button variant="outline" onClick={() => setSuccess(false)}>
          {t("volunteer.success.submitAnother")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto">
      <div className="bg-court rounded-2xl p-8 space-y-6">
        <input type="text" {...register("honeypot")} className="hidden" tabIndex={-1} autoComplete="off" />

        <div>
          <label htmlFor="v-name" className="block text-sm font-semibold text-chalk mb-2">
            {t("volunteer.form.name")} *
          </label>
          <input
            id="v-name"
            {...register("name")}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
          />
          {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="v-email" className="block text-sm font-semibold text-chalk mb-2">
            {t("volunteer.form.email")} *
          </label>
          <input
            id="v-email"
            type="email"
            {...register("email")}
            className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
          />
          {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="v-phone" className="block text-sm font-semibold text-chalk mb-2">
              {t("volunteer.form.phone")}
            </label>
            <input
              id="v-phone"
              type="tel"
              {...register("phone")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
          </div>
          <div>
            <label htmlFor="v-country" className="block text-sm font-semibold text-chalk mb-2">
              {t("volunteer.form.country")}
            </label>
            <input
              id="v-country"
              {...register("country")}
              className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:ring-2 focus:ring-gold focus:border-gold transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-chalk mb-3">
            {t("volunteer.form.skills")} *
          </label>
          <div className="flex flex-wrap gap-3">
            {SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedSkills.includes(skill)
                    ? "bg-gold text-night"
                    : "bg-night text-chalk border border-line hover:border-gold"
                }`}
              >
                {t(`volunteer.skills.${skill}`)}
              </button>
            ))}
          </div>
          {errors.skills && <p className="mt-2 text-sm text-red-400">{errors.skills.message}</p>}
        </div>

        <div>
          <label htmlFor="v-message" className="block text-sm font-semibold text-chalk mb-2">
            {t("volunteer.form.message")} *
          </label>
          <textarea
            id="v-message"
            {...register("message")}
            rows={5}
            placeholder={t("volunteer.form.messagePlaceholder")}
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
          {isSubmitting ? t("volunteer.form.submitting") : t("volunteer.form.submit")}
        </Button>
      </div>
    </form>
  );
}
