import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";
import Container from "@/components/ui/Container";

type Department = InferSelectModel<typeof departments>;

interface DepartmentAboutProps {
  department: Department;
  locale: string;
}

export default function DepartmentAbout({
  department,
  locale,
}: DepartmentAboutProps) {
  const loc = locale as "fr" | "ht" | "en";
  const description = department.description
    ? department.description[loc] || department.description.fr
    : null;

  if (!description) return null;

  return (
    <section className="py-16 md:py-24 bg-court border-y border-line">
      <Container>
        <div className="max-w-3xl mx-auto prose prose-invert prose-lg">
          <div
            className="text-chalk/90 leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
      </Container>
    </section>
  );
}
