import type { MetadataRoute } from "next";
import { pages } from "@/lib/site";
// Required by `output: "export"`: the file is generated once at build time.
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL || "https://metropolitanschool.edu.in";
  return ["", ...Object.keys(pages), "gallery"].map((slug) => ({
    url: base.replace(/\/$/, "") + "/" + slug,
    changeFrequency: slug ? "monthly" : "weekly",
    priority: slug ? 0.7 : 1,
  }));
}
