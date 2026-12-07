import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RIGA Dance Troupe and Academy",
    short_name: "RIGA",
    description: "RIGA Dance Troupe and Academy in Battaramulla, Sri Lanka — elite live stage performances, custom choreography, and dance education.",
    start_url: "/",
    display: "standalone",
    background_color: "#090410",
    theme_color: "#9333ea",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
