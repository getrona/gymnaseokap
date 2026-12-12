"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Button from "@/components/ui/Button";
import I18nField from "@/components/admin/ui/I18nField";
import { departmentSchema } from "@/lib/validators/admin";

interface DepartmentFormProps {
  department?: {
    id: string;
    name: { fr: string; ht: string; en: string };
    description: { fr: string; ht: string; en: string } | null;
    colorAccent: string | null;
  } | null;
  onSubmit: (data: z.infer<typeof departmentSchema>) => Promise<void>;
  onCancel: () => void;
}

export default function DepartmentForm({
  department,
  onSubmit,
  onCancel,
}: DepartmentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: department?.name || { fr: "", ht: "", en: "" },
      description: department?.description || { fr: "", ht: "", en: "" },
      colorAccent: department?.colorAccent || "#F5B700",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name */}
      <I18nField
        label="Nom du département"
        name="name"
        register={register}
        errors={errors}
        type="text"
        required
        placeholder="Ex: Basketball"
        description="Nom affiché sur le site public"
      />

      {/* Description */}
      <I18nField
        label="Description"
        name="description"
        register={register}
        errors={errors}
        type="textarea"
        rows={4}
        placeholder="Décrivez brièvement ce département..."
        description="Description courte pour les pages de présentation"
      />

      {/* Color Accent */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Couleur d&apos;accent
        </label>
        <p className="text-sm text-chalk/60 mb-3">
          Utilisée pour les accents visuels sur la page du département
        </p>
        <div className="flex items-center gap-4">
          <input
            type="color"
            {...register("colorAccent")}
            className="w-16 h-16 rounded-lg border-2 border-line cursor-pointer"
          />
          <input
            type="text"
            {...register("colorAccent")}
            placeholder="#F5B700"
            className="flex-1 px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors font-mono"
          />
        </div>
        {errors.colorAccent && (
          <p className="mt-1 text-sm text-haiti-red">
            {errors.colorAccent.message}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-4 border-t border-line">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-6 py-2 rounded-lg text-chalk hover:bg-line transition-colors disabled:opacity-50"
        >
          Annuler
        </button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Enregistrement..."
            : department
            ? "Mettre à jour"
            : "Créer"}
        </Button>
      </div>
    </form>
  );
}
