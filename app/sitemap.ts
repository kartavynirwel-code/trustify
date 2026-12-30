import type { MetadataRoute } from "next";
import { types } from "@/lib/catalog";
import { pages, site } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.keys(pages), ...types.map(t => "/services/" + t.toLowerCase())]
    .map(path => ({ url: site + path }));
}
