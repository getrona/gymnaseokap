"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Button from "@/components/ui/Button";
import { signIn } from "@/lib/auth/client";

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});

type LoginInput = z.infer<typeof loginSchema>;

interface LoginFormProps {
  locale: string;
}

export default function LoginForm({ locale }: LoginFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await signIn.email({
        email: data.email,
        password: data.password,
      });

      if (result.error) {
        setError(result.error.message || "Échec de la connexion");
        setIsSubmitting(false);
        return;
      }

      // After successful login, check if password change is required
      // This will be enforced by the layout's server-side check
      router.push(`/${locale}/admin`);
      router.refresh();
    } catch (err) {
      setError("Erreur de connexion");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Email */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Email
        </label>
        <input
          type="email"
          {...register("email")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
          placeholder="admin@example.com"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-haiti-red">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Mot de passe
        </label>
        <input
          type="password"
          {...register("password")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
          placeholder="••••••••"
        />
        {errors.password && (
          <p className="mt-1 text-sm text-haiti-red">{errors.password.message}</p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 bg-haiti-red/10 border border-haiti-red/30 rounded-lg">
          <p className="text-haiti-red text-sm">{error}</p>
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Connexion..." : "Se connecter"}
      </Button>
    </form>
  );
}
