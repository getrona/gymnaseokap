"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Button from "@/components/ui/Button";
import { changePassword } from "@/app/actions/auth";
import { Eye, EyeOff, Check } from "lucide-react";

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis"),
    newPassword: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

type PasswordInput = z.infer<typeof passwordSchema>;

interface ChangePasswordFormProps {
  locale: string;
  userId: string;
}

export default function ChangePasswordForm({
  locale,
  userId,
}: ChangePasswordFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
  });

  const newPassword = watch("newPassword", "");

  // Password strength checks
  const checks = {
    minLength: newPassword.length >= 8,
    hasLowercase: /[a-z]/.test(newPassword),
    hasUppercase: /[A-Z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
  };

  const onSubmit = async (data: PasswordInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await changePassword({
        userId,
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      if (!result.success) {
        setError(result.error || "Échec du changement de mot de passe");
        setIsSubmitting(false);
        return;
      }

      // Redirect to dashboard
      router.push(`/${locale}/admin`);
    } catch (err) {
      setError("Erreur lors du changement de mot de passe");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Current Password */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Mot de passe actuel
        </label>
        <div className="relative">
          <input
            type={showCurrentPassword ? "text" : "password"}
            {...register("currentPassword")}
            className="w-full px-4 py-3 pr-12 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-chalk/60 hover:text-chalk transition-colors"
          >
            {showCurrentPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.currentPassword && (
          <p className="mt-1 text-sm text-haiti-red">
            {errors.currentPassword.message}
          </p>
        )}
      </div>

      {/* New Password */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Nouveau mot de passe
        </label>
        <div className="relative">
          <input
            type={showNewPassword ? "text" : "password"}
            {...register("newPassword")}
            className="w-full px-4 py-3 pr-12 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowNewPassword(!showNewPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-chalk/60 hover:text-chalk transition-colors"
          >
            {showNewPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.newPassword && (
          <p className="mt-1 text-sm text-haiti-red">
            {errors.newPassword.message}
          </p>
        )}

        {/* Password strength checklist */}
        {newPassword && (
          <div className="mt-3 space-y-2">
            {[
              {
                label: "Au moins 8 caractères",
                passed: checks.minLength,
              },
              {
                label: "Au moins une minuscule",
                passed: checks.hasLowercase,
              },
              {
                label: "Au moins une majuscule",
                passed: checks.hasUppercase,
              },
              {
                label: "Au moins un chiffre",
                passed: checks.hasNumber,
              },
            ].map((check, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    check.passed ? "bg-gold" : "bg-line"
                  }`}
                >
                  {check.passed && <Check className="w-3 h-3 text-night" />}
                </div>
                <span
                  className={`text-sm ${
                    check.passed ? "text-gold" : "text-chalk/60"
                  }`}
                >
                  {check.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Confirmer le mot de passe
        </label>
        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            {...register("confirmPassword")}
            className="w-full px-4 py-3 pr-12 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-chalk/60 hover:text-chalk transition-colors"
          >
            {showConfirmPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-sm text-haiti-red">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 bg-haiti-red/10 border border-haiti-red/30 rounded-lg">
          <p className="text-haiti-red text-sm">{error}</p>
        </div>
      )}

      {/* Submit */}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Changement en cours..." : "Changer le mot de passe"}
      </Button>
    </form>
  );
}
