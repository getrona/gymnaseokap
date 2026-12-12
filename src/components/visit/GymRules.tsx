import { useTranslations } from "next-intl";
import { CheckCircle } from "lucide-react";

interface GymRulesProps {
  locale: string;
}

export default function GymRules({ locale }: GymRulesProps) {
  // Hardcoded rules - could be moved to DB if needed
  const rules = [
    {
      fr: "Respectez les horaires de votre discipline et arrivez à l'heure",
      ht: "Respekte orè disiplin ou epi rive alè",
      en: "Respect your sport's schedule and arrive on time",
    },
    {
      fr: "Portez une tenue de sport appropriée et des chaussures propres",
      ht: "Mete rad espò apwopriye ak soulye pwòp",
      en: "Wear appropriate sports attire and clean shoes",
    },
    {
      fr: "Maintenez le gymnase propre - utilisez les poubelles",
      ht: "Kenbe jimnaz la pwòp - itilize fatra yo",
      en: "Keep the gymnasium clean - use trash bins",
    },
    {
      fr: "Respectez les entraîneurs, les autres athlètes et l'équipement",
      ht: "Respekte antrenè yo, lòt atlèt yo ak ekipman yo",
      en: "Respect coaches, other athletes, and equipment",
    },
    {
      fr: "Les enfants de moins de 12 ans doivent être accompagnés d'un adulte",
      ht: "Timoun ki gen mwens pase 12 an dwe akonpaye yon granmoun",
      en: "Children under 12 must be accompanied by an adult",
    },
    {
      fr: "Signalez tout équipement endommagé aux entraîneurs",
      ht: "Rapòte nenpòt ekipman ki domaje bay antrenè yo",
      en: "Report any damaged equipment to coaches",
    },
    {
      fr: "Pas de nourriture ni de boissons (sauf eau) dans les zones d'entraînement",
      ht: "Pa gen manje ni bwason (esepte dlo) nan zòn antrenman yo",
      en: "No food or drinks (except water) in training areas",
    },
    {
      fr: "En cas d'urgence, suivez les instructions des entraîneurs",
      ht: "Nan ka ijans, swiv enstriksyon antrenè yo",
      en: "In case of emergency, follow coaches' instructions",
    },
  ];

  const loc = locale as "fr" | "ht" | "en";

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {rules.map((rule, index) => (
        <div key={index} className="flex gap-4">
          <div className="flex-shrink-0">
            <CheckCircle className="w-6 h-6 text-gold" />
          </div>
          <p className="text-chalk/80">{rule[loc]}</p>
        </div>
      ))}
    </div>
  );
}
