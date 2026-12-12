import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { Calendar } from "lucide-react";

export default function EventsPage() {
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Événements"
        title="Calendrier"
        subtitle="Événements à venir au gymnase."
      />

      <div className="mt-12">
        <EmptyState
          icon={<Calendar size={48} />}
          title="Aucun événement à venir"
          description="Les événements seront publiés ici par les administrateurs."
        />
      </div>
    </Container>
  );
}
