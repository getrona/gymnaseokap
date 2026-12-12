"use client";

import { useState } from "react";
import { UseFormRegister, FieldErrors, Path, FieldValues } from "react-hook-form";

interface I18nFieldProps<T extends FieldValues> {
  label: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  errors?: FieldErrors<T>;
  type?: "text" | "textarea";
  placeholder?: string;
  required?: boolean;
  rows?: number;
  description?: string;
}

export default function I18nField<T extends FieldValues>({
  label,
  name,
  register,
  errors,
  type = "text",
  placeholder,
  required = false,
  rows = 4,
  description,
}: I18nFieldProps<T>) {
  const [activeTab, setActiveTab] = useState<"fr" | "ht" | "en">("fr");

  const locales = [
    { code: "fr" as const, label: "Français", required: true },
    { code: "ht" as const, label: "Kreyòl", required: false },
    { code: "en" as const, label: "English", required: false },
  ];

  // Extract errors for each locale
  const getError = (locale: string) => {
    const errorPath = `${name}.${locale}` as Path<T>;
    const error = errors?.[name as keyof FieldErrors<T>] as any;
    return error?.[locale]?.message as string | undefined;
  };

  return (
    <div>
      {/* Label */}
      <label className="block text-chalk font-medium mb-2">
        {label}
        {required && <span className="text-gold ml-1">*</span>}
      </label>

      {/* Description */}
      {description && (
        <p className="text-sm text-chalk/60 mb-3">{description}</p>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-3">
        {locales.map((locale) => (
          <button
            key={locale.code}
            type="button"
            onClick={() => setActiveTab(locale.code)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === locale.code
                ? "bg-gold text-night"
                : "bg-court text-chalk/60 hover:text-chalk"
            }`}
          >
            {locale.label}
            {locale.required && (
              <span className="ml-1 text-xs">(requis)</span>
            )}
          </button>
        ))}
      </div>

      {/* Fields */}
      <div className="space-y-3">
        {locales.map((locale) => (
          <div
            key={locale.code}
            className={activeTab === locale.code ? "block" : "hidden"}
          >
            {type === "textarea" ? (
              <textarea
                {...register(`${name}.${locale.code}` as Path<T>)}
                rows={rows}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors resize-y"
              />
            ) : (
              <input
                type="text"
                {...register(`${name}.${locale.code}` as Path<T>)}
                placeholder={placeholder}
                className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
              />
            )}

            {/* Error for this locale */}
            {getError(locale.code) && (
              <p className="mt-1 text-sm text-haiti-red">
                {getError(locale.code)}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
