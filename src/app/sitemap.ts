import type { MetadataRoute } from "next";
import { pages } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL || "https://metropolitanschool.edu.in";
  return ["", ...Object.keys(pages), "gallery"].map((slug) => ({
    url: base.replace(/\/$/, "") + "/" + slug,
    changeFrequency: slug ? "monthly" : "weekly",
    priority: slug ? 0.7 : 1,
  }));
}
