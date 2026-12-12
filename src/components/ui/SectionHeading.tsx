import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  theme?: "dark" | "light";
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  theme = "dark",
  className,
  ...props
}: SectionHeadingProps) {
  const textColor = theme === "dark" ? "text-chalk" : "text-night";
  const subtitleColor = theme === "dark" ? "text-chalk/70" : "text-night/70";
  
  return (
    <div
      className={cn(
        "space-y-3",
        {
          "text-center mx-auto": align === "center",
          "text-left": align === "left",
        },
        className
      )}
      {...props}
    >
      {eyebrow && (
        <p className="text-xs uppercase tracking-widest text-gold font-bold">
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "text-4xl md:text-5xl lg:text-6xl font-bold uppercase tracking-tight font-barlow",
          textColor
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={cn("text-lg max-w-2xl", subtitleColor, {
          "mx-auto": align === "center",
        })}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default SectionHeading;
