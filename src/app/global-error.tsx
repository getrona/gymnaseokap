"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="fr">
      <body>
        <div className="flex min-h-screen items-center justify-center bg-night text-chalk">
          <div className="text-center px-4">
            <h1 className="text-4xl font-bold mb-4">Une erreur s&apos;est produite</h1>
            <button
              onClick={() => reset()}
              className="mt-4 px-6 py-3 bg-gold text-night rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              Réessayer
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
