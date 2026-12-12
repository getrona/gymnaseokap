import { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Une erreur s'est produite",
  message = "Veuillez réessayer plus tard.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 text-center",
        className
      )}
    >
      <div className="mb-4 text-haiti-red">
        <AlertTriangle size={48} />
      </div>
      <h3 className="text-xl font-semibold text-chalk">{title}</h3>
      {message && (
        <p className="mt-2 text-sm text-chalk/60 max-w-md">{message}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
