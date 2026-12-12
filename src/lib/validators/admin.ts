import { z } from "zod";

// I18n field validator (all three locales required)
const i18nSchema = z.object({
  fr: z.string().min(1, "Le texte français est requis"),
  ht: z.string().min(1, "Le texte créole est requis"),
  en: z.string().min(1, "Le texte anglais est requis"),
});

// Optional i18n (all three can be empty)
const i18nOptionalSchema = z.object({
  fr: z.string(),
  ht: z.string(),
  en: z.string(),
});

// Department
export const departmentSchema = z.object({
  name: i18nSchema,
  description: i18nOptionalSchema.optional(),
  colorAccent: z.string().regex(/^#[0-9A-F]{6}$/i, "Couleur hexadécimale invalide"),
});

// Add more schemas here as we build CRUD screens
