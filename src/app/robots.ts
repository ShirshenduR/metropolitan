import type { MetadataRoute } from "next";
// Required by `output: "export"`: the file is generated once at build time.
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL || "https://metropolitanschool.edu.in";
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: base.replace(/\/$/, "") + "/sitemap.xml",
  };
}
