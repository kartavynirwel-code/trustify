import type { MetadataRoute } from "next";
import { site } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/pay/"]},
    sitemap: site + "/sitemap.xml",
  };
}
