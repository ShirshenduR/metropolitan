"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { img } from "@/lib/site";
export function Hero() {
  const video = useRef<HTMLVideoElement>(null),
    reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false),
    [failed, setFailed] = useState(false),
    [intro, setIntro] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), reduce ? 200 : 2200);
    return () => clearTimeout(timer);
  }, [reduce]);
  useEffect(() => {
    if (!reduce) video.current?.play().catch(() => setPlaying(false));
  }, [reduce]);
  function toggle() {
    if (!video.current) return;
    if (video.current.paused) video.current.play().catch(() => setFailed(true));
    else video.current.pause();
  }
  return (
    <section className="hero" aria-label="Welcome to Metropolitan School">
      <Image
        src="/media/campus-poster.jpg"
        alt="The Metropolitan School campus seen from above"
        fill
        priority
        sizes="100vw"
        className="hero-media"
      />
      {!reduce && !failed && (
        <video
          ref={video}
          className={"hero-media hero-video " + (playing ? "is-playing" : "")}
          muted
          playsInline
          loop
          autoPlay
          preload="metadata"
          poster="/media/campus-poster.jpg"
          onPlaying={() => {
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => {
            setFailed(true);
            setPlaying(false);
          }}
          aria-hidden="true"
        >
          <source
            src="/media/campus-mobile.mp4"
            type="video/mp4"
            media="(max-width:600px)"
          />
          <source src="/media/campus-intro.mp4" type="video/mp4" />
        </video>
      )}
      <AnimatePresence>
        {intro && (
          <motion.div
            className="film-intro"
            initial={{ opacity: 1 }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{
              duration: reduce ? 0.25 : 1.15,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <motion.span
              className="intro-ring intro-ring-one"
              initial={{ scale: 0.2, opacity: 0, rotate: -35 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                duration: reduce ? 0 : 1.6,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            <motion.span
              className="intro-ring intro-ring-two"
              initial={{ scale: 1.4, opacity: 0, rotate: 24 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{
                duration: reduce ? 0 : 1.8,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
            <motion.span
              className="intro-light"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: reduce ? 0 : 1.4,
                delay: 0.2,
                ease: [0.76, 0, 0.24, 1],
              }}
            />
            <motion.div
              className="intro-crest"
              initial={{ opacity: 0, scale: 0.82, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 1.15,
                delay: reduce ? 0 : 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Image
                src={img.logo}
                alt="Metropolitan School crest"
                width={210}
                height={210}
                sizes="(max-width: 800px) 152px, 210px"
                priority
              />
            </motion.div>
            <button
              className="intro-skip"
              onClick={() => setIntro(false)}
              aria-label="Skip opening animation"
            >
              <ArrowUpRight size={19} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="video-status">
        {playing ? "A view from above" : "Welcome to our campus"}
      </div>
      <div className="hero-inner">
        <motion.div
          className={"hero-copy " + (intro ? "intro-playing" : "")}
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.25 }}
        >
          <h1 className="display">
            Metropolitan
            <br />
            <em>School</em>
          </h1>
          <div className="hero-sub">
            <p>
              We Mould Lives.
              <br />
              Rooted in Gorakhpur since 1994.
            </p>
            <div className="hero-links">
              <Link href="#welcome" className="arrow-link">
                Discover our school <ArrowDown size={15} />
              </Link>
              <Link href="/news-events" className="arrow-link">
                Notices & events <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
      <div className="hero-bottom">
        <span>We Mould Lives · Since 1994</span>
        {!reduce && !failed && (
          <button
            className="film-toggle"
            onClick={toggle}
            aria-label={playing ? "Pause campus film" : "Play campus film"}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? "Pause film" : "Play film"}</span>
          </button>
        )}
      </div>
    </section>
  );
}
export function ArrowLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="arrow-link">
      {children}
      <ArrowUpRight size={16} />
    </Link>
  );
}
