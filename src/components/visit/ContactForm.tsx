"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Button from "@/components/ui/Button";
import { submitContactMessage } from "@/app/actions/contact";
import { Check } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  email: z.string().email("Email invalide"),
  phone: z.string().optional(),
  subject: z.string().min(3, "Sujet requis"),
  message: z.string().min(10, "Message trop court"),
  honeypot: z.string().max(0),
});

type ContactInput = z.infer<typeof contactSchema>;

interface ContactFormProps {
  locale: string;
}

export default function ContactForm({ locale }: ContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      honeypot: "",
    },
  });

  const onSubmit = async (data: ContactInput) => {
    setIsSubmitting(true);
    setSubmitError(null);

    const result = await submitContactMessage(data);

    if (result.success) {
      setSubmitSuccess(true);
      reset();
      setTimeout(() => setSubmitSuccess(false), 5000);
    } else {
      setSubmitError(result.error || "Échec de l'envoi");
    }

    setIsSubmitting(false);
  };

  if (submitSuccess) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-gold" />
        </div>
        <h3 className="text-2xl font-bold text-chalk mb-3 font-barlow uppercase">
          Message Envoyé !
        </h3>
        <p className="text-chalk/70 mb-6">
          Merci de nous avoir contactés. Nous vous répondrons bientôt.
        </p>
        <Button onClick={() => setSubmitSuccess(false)} variant="outline">
          Envoyer un autre message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Honeypot */}
      <input
        type="text"
        {...register("honeypot")}
        style={{ position: "absolute", left: "-9999px" }}
        tabIndex={-1}
        autoComplete="off"
      />

      {/* Name */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Nom <span className="text-gold">*</span>
        </label>
        <input
          type="text"
          {...register("name")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-haiti-red">{errors.name.message}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Email <span className="text-gold">*</span>
        </label>
        <input
          type="email"
          {...register("email")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-haiti-red">{errors.email.message}</p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Téléphone
        </label>
        <input
          type="tel"
          {...register("phone")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
        />
      </div>

      {/* Subject */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Sujet <span className="text-gold">*</span>
        </label>
        <input
          type="text"
          {...register("subject")}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors"
        />
        {errors.subject && (
          <p className="mt-1 text-sm text-haiti-red">{errors.subject.message}</p>
        )}
      </div>

      {/* Message */}
      <div>
        <label className="block text-chalk font-medium mb-2">
          Message <span className="text-gold">*</span>
        </label>
        <textarea
          {...register("message")}
          rows={6}
          className="w-full px-4 py-3 bg-night border border-line rounded-lg text-chalk focus:border-gold focus:outline-none transition-colors resize-none"
        />
        {errors.message && (
          <p className="mt-1 text-sm text-haiti-red">{errors.message.message}</p>
        )}
      </div>

      {/* Error */}
      {submitError && (
        <div className="p-4 bg-haiti-red/10 border border-haiti-red/30 rounded-lg">
          <p className="text-haiti-red text-sm">{submitError}</p>
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? "Envoi en cours..." : "Envoyer le message"}
      </Button>
    </form>
  );
}
