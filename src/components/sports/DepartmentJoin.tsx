import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import { MessageCircle, Phone, Users, Clock } from "lucide-react";

type Department = InferSelectModel<typeof departments>;

interface DepartmentJoinProps {
  department: Department;
  locale: string;
  translations: any;
}

function getWhatsAppMessage(deptName: string, locale: string): string {
  if (locale === "ht") {
    return `Bonjou! Mwen enterese nan ${deptName}. Mwen ta renmen gen plis enfòmasyon.`;
  }
  if (locale === "en") {
    return `Hello! I'm interested in ${deptName}. I would like more information.`;
  }
  return `Bonjour ! Je suis intéressé(e) par ${deptName}. J'aimerais avoir plus d'informations.`;
}

export default function DepartmentJoin({
  department,
  locale,
  translations: t,
}: DepartmentJoinProps) {
  const loc = locale as "fr" | "ht" | "en";
  const deptName = department.name[loc] || department.name.fr;
  const whatsappMessage = encodeURIComponent(
    getWhatsAppMessage(deptName, locale)
  );

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-night via-court to-night">
      <Container>
        <SectionHeading
          eyebrow={t("join.eyebrow")}
          title={t("join.title")}
          subtitle={t("join.subtitle")}
          align="center"
          theme="dark"
        />

        <div className="mt-12 max-w-3xl mx-auto">
          {/* Process Steps */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 text-gold mb-4">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-chalk font-semibold mb-2">
                {t("join.step1.title")}
              </h3>
              <p className="text-chalk/70 text-sm">
                {t("join.step1.description")}
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 text-gold mb-4">
                <MessageCircle className="w-8 h-8" />
              </div>
              <h3 className="text-chalk font-semibold mb-2">
                {t("join.step2.title")}
              </h3>
              <p className="text-chalk/70 text-sm">
                {t("join.step2.description")}
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold/10 text-gold mb-4">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-chalk font-semibold mb-2">
                {t("join.step3.title")}
              </h3>
              <p className="text-chalk/70 text-sm">
                {t("join.step3.description")}
              </p>
            </div>
          </div>

          {/* Contact Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {department.contactWhatsapp && (
              <Button
                variant="primary"
                size="lg"
                href={`https://wa.me/${department.contactWhatsapp.replace(/\D/g, "")}?text=${whatsappMessage}`}
                external
                icon={<MessageCircle className="w-5 h-5" />}
              >
                {t("join.whatsapp")}
              </Button>
            )}

            {department.contactPhone && (
              <Button
                variant="outline"
                size="lg"
                href={`tel:${department.contactPhone}`}
                external
                icon={<Phone className="w-5 h-5" />}
              >
                {t("join.call")}
              </Button>
            )}
          </div>

          {/* Note */}
          <p className="mt-8 text-center text-chalk/60 text-sm">
            {t("join.note")}
          </p>
        </div>
      </Container>
    </section>
  );
}
