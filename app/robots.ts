import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/portfolio/data";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
