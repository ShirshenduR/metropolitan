import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
export const metadata: Metadata = {
  title: "School gallery",
  alternates: { canonical: "/gallery" },
  description:
    "See moments from life at Metropolitan School, Gorakhpur through photographs from the school.",
};
export default function GalleryPage() {
  return (
    <section className="page-hero gallery-page">
      <div className="container">
        <div className="section-kicker">
          The school, through its own photographs
        </div>
        <h1 className="display">
          A life in
          <br />
          <em>moments.</em>
        </h1>
        <p>
          Everyday learning, performances and time spent together at
          Metropolitan School, Gorakhpur.
        </p>
        <GalleryGrid />
      </div>
    </section>
  );
}
