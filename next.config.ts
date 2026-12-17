import type { NextConfig } from "next";

// Uploaded photos, videos and PDFs are served by the API, not by Next.js. Allow that
// origin so media URLs can be used with next/image even when optimization is enabled.
const apiOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5080").replace(/\/+$/, "");
const remotePatterns: NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]> = [];
try {
  const { protocol, hostname, port } = new URL(apiOrigin);
  remotePatterns.push({
    protocol: protocol.replace(":", "") as "http" | "https",
    hostname,
    port: port || "",
    pathname: "/uploads/**",
  });
} catch {
  // A malformed NEXT_PUBLIC_API_URL should not break the build; mediaUrl() still
  // points at whatever origin was configured.
}

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"], remotePatterns },
  poweredByHeader: false,
};
export default nextConfig;
