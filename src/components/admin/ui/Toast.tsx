"use client";

import { useEffect } from "react";
import { X, CheckCircle, XCircle, Info, AlertTriangle } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onClose: (id: string) => void;
}

export default function Toast({
  id,
  type,
  title,
  message,
  duration = 5000,
  onClose,
}: ToastProps) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const config = {
    success: {
      icon: CheckCircle,
      bg: "bg-green-500/10",
      border: "border-green-500/30",
      iconColor: "text-green-500",
    },
    error: {
      icon: XCircle,
      bg: "bg-haiti-red/10",
      border: "border-haiti-red/30",
      iconColor: "text-haiti-red",
    },
    info: {
      icon: Info,
      bg: "bg-blue-500/10",
      border: "border-blue-500/30",
      iconColor: "text-blue-500",
    },
    warning: {
      icon: AlertTriangle,
      bg: "bg-gold/10",
      border: "border-gold/30",
      iconColor: "text-gold",
    },
  };

  const { icon: Icon, bg, border, iconColor } = config[type];

  return (
    <div
      className={`${bg} ${border} border rounded-lg p-4 shadow-lg backdrop-blur-sm animate-slide-in-right flex items-start gap-3 max-w-md`}
    >
      <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-chalk text-sm">{title}</h4>
        {message && (
          <p className="text-chalk/70 text-sm mt-1 break-words">{message}</p>
        )}
      </div>
      <button
        onClick={() => onClose(id)}
        className="text-chalk/60 hover:text-chalk transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
