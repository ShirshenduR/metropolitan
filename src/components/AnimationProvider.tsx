"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function AnimationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      anchors: true,
      prevent: () => document.body.style.overflow === "hidden",
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".reveal:not(.programme)").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0, duration: 1.1, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.fromTo(el, { yPercent: -7, scale: 1.16 }, {
          yPercent: 7, scale: 1.16, ease: "none",
          scrollTrigger: {
            trigger: el.parentElement, start: "top bottom",
            end: "bottom top", scrub: 0.8,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>(".image-frame.reveal img, .gallery-item img").forEach((image) => {
        gsap.fromTo(image, { scale: 1.16, clipPath: "inset(9% 5% 9% 5%)" }, {
          scale: 1, clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out",
          scrollTrigger: {
            trigger: image.closest(".reveal") || image,
            start: "top 92%", end: "center 48%", scrub: 0.7,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>(".programme-grid").forEach((grid) => {
        gsap.fromTo(grid.querySelectorAll(".programme"), { y: 55, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.95, stagger: 0.15, ease: "power3.out",
          scrollTrigger: { trigger: grid, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>(".section-head h2, .split-text h2, .intro-title, .quote-block blockquote").forEach((heading) => {
        gsap.fromTo(heading, { clipPath: "inset(0 0 100% 0)" }, {
          clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "power3.inOut",
          scrollTrigger: { trigger: heading, start: "top 94%", once: true },
        });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 500);
    let active = true;
    document.fonts.ready.then(() => { if (active) refresh(); });
    const images = Array.from(document.querySelectorAll<HTMLImageElement>("main img"));
    images.forEach((image) => image.addEventListener("load", refresh, { once: true }));

    return () => {
      active = false;
      window.clearTimeout(timer);
      images.forEach((image) => image.removeEventListener("load", refresh));
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [pathname]);

  return <>{children}</>;
}
