"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/components/admin/ui/ToastProvider";
import Button from "@/components/ui/Button";
import I18nField from "@/components/admin/ui/I18nField";
import { ExternalLink, Eye, Upload, X } from "lucide-react";
import Link from "next/link";
import { updateDepartmentSettings } from "@/app/actions/departments";
import { put } from "@vercel/blob";

const departmentSettingsSchema = z.object({
  description: z.object({
    fr: z.string().min(1, "Description française requise"),
    ht: z.string(),
    en: z.string(),
  }),
  ageGroups: z.object({
    fr: z.string(),
    ht: z.string(),
    en: z.string(),
  }).optional(),
  contactWhatsapp: z.string().optional(),
  contactPhone: z.string().optional(),
});

type SettingsFormData = z.infer<typeof departmentSettingsSchema>;

interface Department {
  id: string;
  slug: string;
  name: { fr: string; ht: string; en: string };
  description: { fr: string; ht: string; en: string } | null;
  coverImage: string | null;
  ageGroups: { fr: string; ht: string; en: string } | null;
  contactWhatsapp: string | null;
  contactPhone: string | null;
}

interface DepartmentSettingsClientProps {
  department: Department;
  locale: string;
}

export default function DepartmentSettingsClient({
  department,
  locale,
}: DepartmentSettingsClientProps) {
  const toast = useToast();
  const [coverImage, setCoverImage] = useState(department.coverImage);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(departmentSettingsSchema),
    defaultValues: {
      description: department.description || { fr: "", ht: "", en: "" },
      ageGroups: department.ageGroups || { fr: "", ht: "", en: "" },
      contactWhatsapp: department.contactWhatsapp || "",
      contactPhone: department.contactPhone || "",
    },
  });

  const onSubmit = async (data: SettingsFormData) => {
    try {
      const result = await updateDepartmentSettings(department.id, {
        ...data,
        coverImage,
      });

      if (result.success) {
        toast.success("Paramètres enregistrés", "Les modifications ont été sauvegardées");
      } else {
        toast.error("Erreur", result.error || "Échec de l'enregistrement");
      }
    } catch (error) {
      toast.error("Erreur", "Une erreur est survenue");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Fichier invalide", "Veuillez sélectionner une image");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Fichier trop volumineux", "Taille maximale: 5 MB");
      return;
    }

    setIsUploadingImage(true);

    try {
      // Client-side resize if needed
      const resized = await resizeImage(file, 2000);

      // Upload to Vercel Blob
      const blob = await put(`departments/${department.id}/${Date.now()}-${file.name}`, resized, {
        access: "public",
      });

      setCoverImage(blob.url);
      toast.success("Image téléchargée", "N'oubliez pas d'enregistrer les modifications");
    } catch (error) {
      console.error("Image upload error:", error);
      toast.error("Erreur", "Échec du téléchargement de l'image");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setCoverImage(null);
    toast.info("Image retirée", "N'oubliez pas d'enregistrer les modifications");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/admin/dept/${department.id}`}
              className="text-chalk/60 hover:text-chalk transition-colors"
            >
              {department.name.fr}
            </Link>
            <span className="text-chalk/40">/</span>
            <h1 className="text-3xl font-bold text-chalk">Paramètres</h1>
          </div>
          <p className="text-chalk/60 mt-1">
            Gérer les informations publiques du département
          </p>
        </div>

        <Link
          href={`/${locale}/sports/${department.slug}`}
          target="_blank"
          className="inline-flex"
        >
          <Button variant="ghost" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Voir la page publique
            <ExternalLink className="w-3 h-3" />
          </Button>
        </Link>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Cover Image */}
        <div className="bg-court rounded-xl border border-line p-6">
          <h2 className="text-xl font-semibold text-chalk mb-4">
            Image de couverture
          </h2>

          {coverImage ? (
            <div className="relative">
              <img
                src={coverImage}
                alt="Cover"
                className="w-full h-64 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 p-2 bg-haiti-red rounded-full hover:bg-haiti-red/90 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-line rounded-lg p-12 text-center">
              <Upload className="w-12 h-12 text-chalk/40 mx-auto mb-4" />
              <p className="text-chalk/60 mb-4">
                Téléchargez une image de couverture pour la page publique
              </p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploadingImage}
                  className="hidden"
                />
                <Button type="button" disabled={isUploadingImage}>
                  {isUploadingImage ? "Téléchargement..." : "Choisir une image"}
                </Button>
              </label>
              <p className="text-xs text-chalk/40 mt-2">
                JPG, PNG ou WebP • Max 5 MB • Recommandé: 2000×800px
              </p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="bg-court rounded-xl border border-line p-6">
          <h2 className="text-xl font-semibold text-chalk mb-4">Description</h2>

          <I18nField
            label="Description du département"
            name="description"
            register={register}
            errors={errors}
            type="textarea"
            rows={6}
            required
            placeholder="Décrivez le département, son histoire, ses objectifs..."
            description="Affichée sur la page publique du département"
          />
        </div>

        {/* Age Groups */}
        <div className="bg-court rounded-xl border border-line p-6">
          <h2 className="text-xl font-semibold text-chalk mb-4">
            Groupes d&apos;âge
          </h2>

          <I18nField
            label="Catégories d'âge acceptées"
            name="ageGroups"
            register={register}
            errors={errors}
            type="text"
            placeholder="Ex: 6-12 ans (enfants), 13-17 ans (adolescents), 18+ ans (adultes)"
            description="Facultatif • Affiché sur la page publique"
          />
        </div>

        {/* Contact */}
        <div className="bg-court rounded-xl border border-line p-6">
          <h2 className="text-xl font-semibold text-chalk mb-4">Contact</h2>

          <div className="space-y-4">
            {/* WhatsApp */}
            <div>
              <label className="block text-chalk font-medium mb-2">
                WhatsApp
              </label>
              <input
                type="text"
                {...register("contactWhatsapp")}
                placeholder="+509 37 12 34 56"
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
              />
              <p className="text-xs text-chalk/60 mt-1">
                Format international recommandé (+509...)
              </p>
              {errors.contactWhatsapp && (
                <p className="mt-1 text-sm text-haiti-red">
                  {errors.contactWhatsapp.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-chalk font-medium mb-2">
                Téléphone
              </label>
              <input
                type="text"
                {...register("contactPhone")}
                placeholder="+509 37 12 34 56"
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
              />
              <p className="text-xs text-chalk/60 mt-1">
                Numéro affiché sur la page publique
              </p>
              {errors.contactPhone && (
                <p className="mt-1 text-sm text-haiti-red">
                  {errors.contactPhone.message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-line">
          <Link href={`/${locale}/admin/dept/${department.id}`}>
            <Button type="button" variant="ghost">
              Annuler
            </Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement..." : "Enregistrer les modifications"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// Helper function to resize image client-side
async function resizeImage(file: File, maxWidth: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to create blob"));
          }
        },
        "image/webp",
        0.9
      );
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
