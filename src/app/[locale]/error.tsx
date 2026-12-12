"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-20">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="mb-6 text-haiti-red">
          <AlertTriangle size={80} />
        </div>
        <h1 className="text-4xl font-display font-bold mb-4">
          Une erreur s&apos;est produite
        </h1>
        <p className="text-chalk/70 mb-8 max-w-md">
          Désolé, quelque chose s&apos;est mal passé. Veuillez réessayer.
        </p>
        <Button onClick={() => reset()}>Réessayer</Button>
      </div>
    </Container>
  );
}
