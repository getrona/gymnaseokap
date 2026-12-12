"use client";

import { useEffect } from "react";
import Button from "@/components/ui/Button";
import { X, AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "default";
  isLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  variant = "default",
  isLoading = false,
}: ConfirmDialogProps) {
  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isLoading, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const variantStyles = {
    danger: {
      icon: "bg-haiti-red/20 text-haiti-red",
      button: "bg-haiti-red hover:bg-haiti-red/90",
    },
    warning: {
      icon: "bg-gold/20 text-gold",
      button: "bg-gold hover:bg-gold/90",
    },
    default: {
      icon: "bg-gold/20 text-gold",
      button: "bg-gold hover:bg-gold/90",
    },
  };

  const style = variantStyles[variant];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-night/80 backdrop-blur-sm z-50"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-court border border-line rounded-2xl shadow-xl max-w-md w-full p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${style.icon}`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-semibold text-chalk">{title}</h2>
            </div>
            {!isLoading && (
              <button
                onClick={onClose}
                className="text-chalk/60 hover:text-chalk transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Description */}
          <p className="text-chalk/80 mb-6 pl-13">{description}</p>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg text-chalk hover:bg-line transition-colors disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <Button
              onClick={onConfirm}
              disabled={isLoading}
              className={style.button}
            >
              {isLoading ? "En cours..." : confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
