import type { MetadataRoute } from "next";
import { CASE_STUDIES, SITE_URL, UPDATED } from "@/components/portfolio/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: UPDATED, images: [`${SITE_URL}/neeraj-sharma.png`] },
    ...CASE_STUDIES.map((study) => ({
      url: `${SITE_URL}/work/${study.slug}/`,
      lastModified: UPDATED,
      images: [`${SITE_URL}${study.image}`],
    })),
  ];
}
