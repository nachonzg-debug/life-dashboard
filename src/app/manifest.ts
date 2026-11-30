import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vice Life — Personal Dashboard",
    short_name: "Vice Life",
    description: "Calendar, school deadlines, email alerts, CFA prep and kitchen tracker.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0d",
    theme_color: "#0a0a0d",
    orientation: "portrait",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable/192", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
