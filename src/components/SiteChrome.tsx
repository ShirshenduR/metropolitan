"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { img, navLinks } from "@/lib/site";
export function SiteHeader() {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLElement>(null);
  const path = usePathname(),
    reduced = useReducedMotion();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 65);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const links = Array.from(
          panel.current?.querySelectorAll<HTMLAnchorElement>("a[href]") || [],
        );
        const targets: HTMLElement[] = [
          ...links,
          ...(toggle.current ? [toggle.current] : []),
        ];
        const current = targets.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        targets[
          (current + (e.shiftKey ? -1 : 1) + targets.length) % targets.length
        ]?.focus();
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", keyboard);
    };
  }, [open]);
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>Gorakhpur, India · Since 1994</span>
          <div className="topbar-right">
            <a href="tel:+919838786999">+91 98387 86999</a>
            <span>We Mould Lives</span>
          </div>
        </div>
      </div>
      <header
        className={
          "header " +
          (path === "/" ? "home-header " : "") +
          (scrolled || path !== "/" ? "is-scrolled " : "") +
          (open ? "menu-open" : "")
        }
      >
        <div className="container header-inner">
          <Link
            href="/"
            className="brand-lockup"
            aria-label="Metropolitan School home"
            onClick={() => setOpen(false)}
          >
            <Image
              src={img.logo}
              width={60}
              height={60}
              sizes="(max-width: 480px) 37px, (max-width: 800px) 43px, 50px"
              alt=""
              priority
            />
            <span className="brand-name">
              <strong>Metropolitan School</strong>
              <span>Gorakhpur · We Mould Lives</span>
            </span>
          </Link>
          <div className="header-actions">
            <Link
              href="/our-institutions"
              className="branches-link"
              aria-current={path === "/our-institutions" ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              Our branches <ArrowUpRight size={14} />
            </Link>
            <Link
              href="/admissions"
              className="nav-cta"
              onClick={() => setOpen(false)}
            >
              Admissions enquiry <ArrowUpRight size={14} />
            </Link>
            <button
              ref={toggle}
              className={"menu-toggle " + (open ? "active" : "")}
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="main-menu"
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav
            ref={panel}
            id="main-menu"
            className="menu-panel"
            aria-label="Main navigation"
            initial={
              reduced ? false : { opacity: 0, clipPath: "inset(0 0 100% 0)" }
            }
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.4 }}
          >
            <div className="menu-heading">
              <span className="eyebrow">Find your Metropolitan</span>
              <p>A world of possibility.</p>
            </div>
            <div className="menu-list">
              {navLinks.map(([href, label], i) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={path === href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {label}
                  <ArrowUpRight size={18} />
                </Link>
              ))}
            </div>
            <div className="menu-bottom">
              <span>
                Rooted in Gorakhpur.
                <br />
                Open to possibility.
              </span>
              <div className="menu-bottom-links">
                <Link href="/admin" onClick={() => setOpen(false)}>Admin login ↗</Link>
                <a href="mailto:contact@metropolitanschool.edu.in">Let’s talk about your child’s future ↗</a>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">Metropolitan School</div>
            <p>
              We Mould Lives.
              <br />
              Gorakhpur, Uttar Pradesh, India.
              <br />
              Established 1994.
            </p>
            <a
              className="footer-social"
              href="https://www.facebook.com/metropolitanschoolofficial"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Metropolitan School on Facebook (opens in a new tab)"
            >
              Facebook <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
          <div>
            <h4>Explore</h4>
            <div className="footer-links">
              {navLinks.slice(0, 4).map(([href, label]) => (
                <Link href={href} key={href}>
                  {label}
                </Link>
              ))}
              <Link href="/achievements">Student recognition</Link>
            </div>
          </div>
          <div>
            <h4>Your next step</h4>
            <div className="footer-links">
              <Link href="/admissions">Admissions</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/mandatory-disclosures">Mandatory disclosures</Link>
              <Link href="/policies">Policies</Link>
              <Link href="/admin">Admin login</Link>
            </div>
          </div>
          <div>
            <h4>Get in touch</h4>
            <p>
              <a href="tel:+919838786999">+91 98387 86999</a>
              <br />
              <a href="mailto:contact@metropolitanschool.edu.in">
                contact@metropolitanschool.edu.in
              </a>
            </p>
            <p>
              Medical College Road,
              <br />
              Gulhariya Bazar, Gorakhpur
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Metropolitan School. All rights
            reserved.
          </span>
          <span>CISCE affiliation · UP-164</span>
        </div>
      </div>
    </footer>
  );
}
