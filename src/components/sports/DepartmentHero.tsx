import type { InferSelectModel } from "drizzle-orm";
import { departments } from "@/db/schema";
import Container from "@/components/ui/Container";

type Department = InferSelectModel<typeof departments>;

interface DepartmentHeroProps {
  department: Department;
  locale: string;
}

export default function DepartmentHero({
  department,
  locale,
}: DepartmentHeroProps) {
  const loc = locale as "fr" | "ht" | "en";
  const name = department.name[loc] || department.name.fr;

  return (
    <section className="relative h-[60vh] min-h-[400px] flex items-end">
      {/* Cover Image */}
      {department.coverImage ? (
        <img
          src={department.coverImage}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-court via-night to-court" />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/80 to-transparent" />

      {/* Optional color accent tint */}
      {department.colorAccent && (
        <div
          className="absolute inset-0 mix-blend-overlay opacity-10"
          style={{ backgroundColor: department.colorAccent }}
        />
      )}

      {/* Content */}
      <Container className="relative pb-12 md:pb-16">
        <div className="max-w-3xl">
          <h1
            className="text-5xl md:text-7xl lg:text-8xl font-black text-chalk mb-4 font-barlow uppercase tracking-tighter leading-none"
            style={
              department.colorAccent
                ? { textShadow: `0 0 60px ${department.colorAccent}40` }
                : undefined
            }
          >
            {name}
          </h1>
          <p className="text-xl md:text-2xl text-chalk/90">
            {department.shortDescription[loc] || department.shortDescription.fr}
          </p>
        </div>
      </Container>
    </section>
  );
}
