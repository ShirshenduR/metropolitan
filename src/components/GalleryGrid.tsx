"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { img, A } from "@/lib/site";
const images = [
  {
    src: img.aerial,
    alt: "Aerial panorama of the Metropolitan School campus",
    title: "The campus from above",
  },
  {
    src: img.campus,
    alt: "Metropolitan School buildings",
    title: "A place to learn",
  },
  {
    src: img.campusDetail,
    alt: "School building and campus entrance",
    title: "At the heart of campus",
  },
  {
    src: img.courtyard,
    alt: "School campus surroundings",
    title: "Space to grow",
  },
  {
    src: img.library,
    alt: "Students working in the school library",
    title: "A quiet place to explore",
  },
  {
    src: img.science,
    alt: "Science laboratory at Metropolitan School",
    title: "Learning by doing",
  },
  {
    src: img.sports,
    alt: "Students taking part in sports",
    title: "Move with confidence",
  },
  {
    src: img.cultural,
    alt: "A student cultural performance",
    title: "On stage together",
  },
  {
    src: img.dance,
    alt: "Student dance performance",
    title: "Find your rhythm",
  },
  { src: img.picnic, alt: "Students on an outing", title: "Learning together" },
  {
    src: img.activity,
    alt: "Young students taking part in an early years activity",
    title: "A joyful start",
  },
  {
    src: A + "ActivityRoom-2_7175f24904.JPG",
    alt: "Learning space for younger students",
    title: "Room to discover",
  },
  {
    src: A + "Sports-4_bdb60a89a2.JPG",
    alt: "School sports activity",
    title: "Play with purpose",
  },
  {
    src: A + "Cultural-4_a482444134.JPG",
    alt: "Students performing at a school event",
    title: "A school celebration",
  },
  {
    src: A + "Excellence-2_16a049c06a.jpg",
    alt: "Student recognition at school",
    title: "A proud moment",
  },
  {
    src: A + "b1r1_aba1d5bf7e.jpg",
    alt: "Students learning together",
    title: "Inside the school",
  },
];
export function GalleryGrid() {
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDivElement>(null),
    restore = useRef<HTMLElement | null>(null),
    reduce = useReducedMotion();
  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return;
    restore.current = document.activeElement as HTMLElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previous;
      restore.current?.focus();
    };
  }, [isOpen]);
  useEffect(() => {
    if (active === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        const buttons = Array.from(
          dialog.current?.querySelectorAll<HTMLButtonElement>("button") || [],
        );
        const current = buttons.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        e.preventDefault();
        buttons[
          (current + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
        ]?.focus();
      }
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight")
        setActive((i) => (i === null ? 0 : (i + 1) % images.length));
      if (e.key === "ArrowLeft")
        setActive((i) =>
          i === null ? 0 : (i - 1 + images.length) % images.length,
        );
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active]);
  return (
    <>
      <div className="gallery-grid">
        {images.map((item, i) => (
          <button
            className="gallery-item reveal"
            key={item.title}
            onClick={() => setActive(i)}
            aria-label={"Open photo: " + item.title}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 480px) 100vw, (max-width: 800px) 50vw, 60vw"
            />
            <span className="gallery-open">View photograph ↗</span>
            <span className="gallery-caption">{item.title}</span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {active !== null && (
          <motion.div
            ref={dialog}
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={images[active].title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
          >
            <button
              className="lightbox-close"
              onClick={() => setActive(null)}
              aria-label="Close gallery"
            >
              <X />
            </button>
            <button
              className="lightbox-arrow prev"
              onClick={(e) => {
                e.stopPropagation();
                setActive((active - 1 + images.length) % images.length);
              }}
              aria-label="Previous photo"
            >
              <ArrowLeft />
            </button>
            <motion.div
              className="lightbox-image"
              initial={reduce ? false : { scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={images[active].src}
                alt={images[active].alt}
                fill
                sizes="90vw"
                priority
              />
              <div>
                {images[active].title}{" "}
                <span>
                  {String(active + 1).padStart(2, "0")} /{" "}
                  {String(images.length).padStart(2, "0")}
                </span>
              </div>
            </motion.div>
            <button
              className="lightbox-arrow next"
              onClick={(e) => {
                e.stopPropagation();
                setActive((active + 1) % images.length);
              }}
              aria-label="Next photo"
            >
              <ArrowRight />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
