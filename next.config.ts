import type { NextConfig } from "next";

// Production ships as a static export inside the ASP.NET bundle: the API serves the
// generated HTML, JS, CSS and images from its wwwroot, so there is no Next.js server and
// no runtime image optimizer. See deployment.md.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
};
export default nextConfig;
