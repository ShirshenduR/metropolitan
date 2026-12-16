"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { img } from "@/lib/site";
const chapters = [
  {
    label: "Discover",
    eyebrow: "Ideas come alive",
    title: "A question can open a world.",
    body: "A book, an experiment, a new way of seeing. Learning at Metropolitan encourages children to explore ideas and develop their own understanding.",
    image: img.library,
    alt: "Students studying in the school library",
    href: "/academics",
    link: "Explore academics",
  },
  {
    label: "Participate",
    eyebrow: "Stronger together",
    title: "Find your place. Play your part.",
    body: "From the sports hall to the school grounds, shared activities make room for participation, friendship and a sense of belonging.",
    image: img.sports,
    alt: "Students playing badminton in the school sports hall",
    href: "/sports",
    link: "Discover sport",
  },
  {
    label: "Express",
    eyebrow: "There is more than one way to shine",
    title: "Let every talent find its stage.",
    body: "Dance, music and cultural programmes bring creativity into school life. A space to express yourself, and the confidence to be seen.",
    image: img.cultural,
    alt: "Students performing on stage at a school programme",
    href: "/activities",
    link: "Life beyond the classroom",
  },
];
export function Discovery() {
  const [active, setActive] = useState(0),
    reduce = useReducedMotion(),
    chapter = chapters[active];
  return (
    <section className="discovery section-pad">
      <div className="container">
        <div className="discovery-head reveal">
          <div>
            <div className="section-kicker">A life of possibilities</div>
            <h2 className="display">
              Discover. Participate.
              <br />
              <em>Become.</em>
            </h2>
          </div>
          <p>
            Different interests. Shared values.
            <br />
            Explore the many sides of a Metropolitan education.
          </p>
        </div>
        <div
          role="tabpanel"
          id="discovery-panel"
          aria-labelledby={"discovery-tab-" + active}
          className="discovery-stage"
        >
          <AnimatePresence mode="wait">
            <motion.div
              className="discovery-copy"
              key={active}
              initial={reduce ? false : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="eyebrow">{chapter.eyebrow}</div>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
              <Link className="arrow-link" href={chapter.href}>
                {chapter.link}
                <ArrowUpRight size={16} />
              </Link>
            </motion.div>
          </AnimatePresence>
          <div className="discovery-photo">
            <AnimatePresence mode="sync">
              <motion.div
                key={chapter.image}
                style={{ position: "absolute", inset: 0 }}
                initial={reduce ? false : { opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65 }}
              >
                <Image
                  src={chapter.image}
                  alt={chapter.alt}
                  fill
                  sizes="(max-width:800px) 100vw, 55vw"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div
          className="discovery-tabs"
          role="tablist"
          aria-label="Explore school life"
        >
          {chapters.map((c, i) => (
            <button
              id={"discovery-tab-" + i}
              role="tab"
              aria-selected={i === active}
              aria-controls="discovery-panel"
              tabIndex={i === active ? 0 : -1}
              key={c.label}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (
                  e.key === "ArrowRight" ||
                  e.key === "ArrowLeft" ||
                  e.key === "Home" ||
                  e.key === "End"
                ) {
                  e.preventDefault();
                  const n =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? 2
                        : (active + (e.key === "ArrowRight" ? 1 : 2)) % 3;
                  setActive(n);
                  document.getElementById("discovery-tab-" + n)?.focus();
                }
              }}
            >
              <span>0{i + 1}</span>
              {c.label}
              <span className="sr-only"> chapter</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
