import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gymnase du Champ de Mars",
    short_name: "Champ de Mars",
    description: "Gymnase communautaire de Cap-Haïtien - Sports, formation et communauté",
    start_url: "/fr",
    display: "standalone",
    background_color: "#0A0F1C",
    theme_color: "#0A0F1C",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
