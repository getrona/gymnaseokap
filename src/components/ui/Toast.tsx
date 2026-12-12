"use client";

import { ReactNode } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface ToastProps {
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "info";
  onClose?: () => void;
  className?: string;
}

const icons = {
  default: null,
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

export function Toast({
  title,
  description,
  variant = "default",
  onClose,
  className,
}: ToastProps) {
  const Icon = icons[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={cn(
        "pointer-events-auto flex w-full max-w-md gap-3 rounded-2xl border bg-court p-4 shadow-lg",
        {
          "border-line": variant === "default",
          "border-gold": variant === "success",
          "border-haiti-red": variant === "error",
          "border-haiti-blue": variant === "info",
        },
        className
      )}
    >
      {Icon && (
        <div
          className={cn("flex-shrink-0", {
            "text-gold": variant === "success",
            "text-haiti-red": variant === "error",
            "text-haiti-blue": variant === "info",
          })}
        >
          <Icon size={20} />
        </div>
      )}
      <div className="flex-1">
        <p className="font-medium text-chalk">{title}</p>
        {description && (
          <p className="mt-1 text-sm text-chalk/60">{description}</p>
        )}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 rounded-lg p-1 text-chalk/60 hover:bg-line hover:text-chalk"
        >
          <X size={16} />
        </button>
      )}
    </motion.div>
  );
}
