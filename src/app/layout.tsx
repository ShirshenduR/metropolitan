import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { AnimationProvider } from "@/components/AnimationProvider";
import { ParentAssistant } from "@/components/ParentAssistant";
import "@fontsource-variable/dm-sans";
import "@fontsource/dm-serif-display";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://metropolitanschool.edu.in",
  ),
  title: {
    default: "Metropolitan School, Gorakhpur · We Mould Lives",
    template: "%s · Metropolitan School",
  },
  alternates: { canonical: "/" },
    description:
      "Discover Metropolitan School, Gorakhpur. An English-medium, co-educational CISCE-affiliated school founded in 1994. We mould lives.",
  openGraph: {
    title: "Metropolitan School · We Mould Lives",
    description:
      "Rooted in values. Inspired by curiosity. Discover Metropolitan School, Gorakhpur.",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/images/metropolitanschool.edu.in/Images/ban2_e528d441a4.jpg",
        width: 1400,
        height: 450,
      },
    ],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "School",
              name: "Metropolitan School, Gorakhpur",
              url: "https://metropolitanschool.edu.in",
              foundingDate: "1994",
              telephone: "+919838786999",
              email: "contact@metropolitanschool.edu.in",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Medical College Road, Gulhariya Bazar",
                addressLocality: "Gorakhpur",
                addressRegion: "Uttar Pradesh",
                addressCountry: "IN",
              },
            }),
          }}
        />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div className="site-shell">
          <SiteHeader />
          <AnimationProvider>
            <main id="main-content">{children}</main>
          </AnimationProvider>
          <SiteFooter />
          <ParentAssistant />
        </div>
      </body>
    </html>
  );
}
