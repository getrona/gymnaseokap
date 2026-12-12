"use client";

import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues with Leaflet
const Map = dynamic(() => import("./Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-court flex items-center justify-center">
      <p className="text-chalk/60">Chargement de la carte...</p>
    </div>
  ),
});

export default function LocationMap() {
  return <Map />;
}
