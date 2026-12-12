import { ButtonHTMLAttributes, forwardRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  href?: string;
  external?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      href,
      external,
      icon,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = cn(
      "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-night disabled:pointer-events-none disabled:opacity-50",
      {
        "bg-gold text-night hover:shadow-[0_0_20px_rgba(245,183,0,0.5)] active:scale-95":
          variant === "primary",
        "border border-gold text-gold hover:bg-gold hover:text-night":
          variant === "outline",
        "text-gold hover:bg-gold/10": variant === "ghost",
        "px-3 py-1.5 text-sm min-h-[36px]": size === "sm",
        "px-5 py-2.5 text-base min-h-[44px]": size === "md",
        "px-7 py-3.5 text-lg min-h-[52px]": size === "lg",
      },
      className
    );

    if (href) {
      return (
        <a
          href={href}
          className={baseClasses}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {icon}
          {children}
        </a>
      );
    }

    return (
      <button ref={ref} className={baseClasses} {...props}>
        {icon}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { Button };
