import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Neeraj Sharma · Founder, Product Builder & Full-Stack Engineer",
    short_name: "Neeraj Sharma",
    description:
      "Founder of Docsiv, product builder and full-stack engineer working on AI and SaaS products.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [
      {
        src: "/icon",
        sizes: "64x64",
        type: "image/png",
      },
    ],
  };
}
