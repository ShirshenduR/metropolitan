"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { mediaUrl } from "@/lib/media";
import { API_BASE } from "@/lib/api";

const API = API_BASE;
type Kind = "notice" | "event" | "photo" | "video" | "document";
type Item = { id: number; type: Kind; title: string; body?: string | null; mediaUrl?: string | null; thumbnailUrl?: string | null; album?: string | null; alt?: string | null; publishedAt?: string | null; isPublished: boolean };
type Mode = "home" | "news" | "documents";
const TYPES_BY_MODE: Record<Mode, Kind[]> = { home: ["notice", "event", "video"], news: ["notice", "event"], documents: ["document"] };
// Notices and events are shown a page at a time in the full news listing.
const NEWS_PAGE_SIZE = 6;
const dateLabel = (date?: string | null) => date ? new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";

function pageNumbers(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1].filter((n) => n >= 1 && n <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i > 0 && n - sorted[i - 1] > 1 ? ["gap" as const, n] : [n]));
}

function PaginatedCards({ items, reduceMotion, label }: { items: Item[]; reduceMotion: boolean; label: string }) {
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const pageCount = Math.max(1, Math.ceil(items.length / NEWS_PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const slice = items.slice((current - 1) * NEWS_PAGE_SIZE, current * NEWS_PAGE_SIZE);
  function go(next: number) {
    setPage(next);
    top.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  return <>
    <div ref={top} className="live-content-grid">{slice.map((item, index) => <ContentCard key={item.type + "-" + item.id} item={item} index={index} reduceMotion={reduceMotion} />)}</div>
    {pageCount > 1 && <nav className="content-pager" aria-label={label + " pages"}>
      <button type="button" className="content-pager-step" onClick={() => go(current - 1)} disabled={current === 1} aria-label={"Previous page of " + label.toLowerCase()}><ChevronLeft size={15} /> Previous</button>
      <div className="content-pager-numbers">
        {pageNumbers(current, pageCount).map((n, i) => n === "gap"
          ? <span key={"gap-" + i} className="content-pager-gap" aria-hidden="true">…</span>
          : <button type="button" key={n} className={n === current ? "active" : ""} aria-current={n === current ? "page" : undefined} aria-label={"Page " + n} onClick={() => go(n)}>{n}</button>)}
      </div>
      <button type="button" className="content-pager-step" onClick={() => go(current + 1)} disabled={current === pageCount} aria-label={"Next page of " + label.toLowerCase()}>Next <ChevronRight size={15} /></button>
      <span className="sr-only" aria-live="polite">Page {current} of {pageCount}</span>
    </nav>}
  </>;
}
function videoEmbed(url: string) {
  try { const parsed = new URL(url); const id = parsed.hostname.includes("youtu.be") ? parsed.pathname.slice(1) : parsed.searchParams.get("v"); return id ? "https://www.youtube-nocookie.com/embed/" + id : null; } catch { return null; }
}

function ContentCard({ item, index, reduceMotion }: { item: Item; index: number; reduceMotion: boolean }) {
  const file = mediaUrl(item.mediaUrl);
  const poster = mediaUrl(item.thumbnailUrl) || undefined;
  const embed = item.type === "video" && file ? videoEmbed(file) : null;
  const attachment = (item.type === "notice" || item.type === "event" || item.type === "document") && file;
  return <motion.article className="live-content-card" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.45, delay: Math.min(index % 3, 2) * 0.08 }}>
    {item.type === "video" && file && (embed ? <iframe src={embed} title={item.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <video controls playsInline preload="metadata" poster={poster}><source src={file} />Your browser cannot play this video.</video>)}
    {item.type === "photo" && file && <Image src={poster || file} alt={item.alt || item.title} width={900} height={600} unoptimized />}
    <div className="live-content-card-copy"><div className="live-content-meta"><span>{item.type === "notice" ? "Notice" : item.type === "event" ? "Event" : item.type === "document" ? "Document" : item.type === "video" ? "Campus film" : "Photo"}</span>{dateLabel(item.publishedAt) && <time dateTime={item.publishedAt || undefined}>{dateLabel(item.publishedAt)}</time>}</div><h3>{item.title}</h3>{item.body && <p>{item.body}</p>}{attachment && <a className="arrow-link" href={attachment} target="_blank" rel="noreferrer">Open attached PDF <ArrowUpRight size={15} /></a>}</div>
  </motion.article>;
}

export function LiveSchoolContent({ mode }: { mode: Mode }) {
  const types = TYPES_BY_MODE[mode];
  const [content, setContent] = useState<Partial<Record<Kind, Item[]>>>({});
  const [loaded, setLoaded] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  useEffect(() => {
    let live = true;
    Promise.all(types.map(async (type) => {
      try { const response = await fetch(API + "/api/content/" + type, { cache: "no-store" }); return [type, response.ok ? await response.json() as Item[] : []] as const; }
      catch { return [type, []] as const; }
    })).then((entries) => { if (live) { setContent(Object.fromEntries(entries)); setLoaded(true); } });
    return () => { live = false; };
  }, [types]);
  const all = types.flatMap((type) => (content[type] || []).map((item) => ({ ...item, type }))).sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
  const items = mode === "home" ? all.slice(0, 4) : all;
  const notices = content.notice || [];
  const events = content.event || [];
  const heading = mode === "documents" ? "School documents" : mode === "news" ? "Notices & events" : "Latest from Metropolitan";
  const renderGroup = (title: string, kicker: string, group: Item[]) => <section className="news-stream" aria-label={title}><div className="news-stream-heading"><div><span className="section-kicker">{kicker}</span><h3>{title}</h3></div><span className="news-stream-count">{group.length.toString().padStart(2, "0")}</span></div>{group.length ? <PaginatedCards key={title} items={group} reduceMotion={reduceMotion} label={title} /> : <p className="live-content-empty">{title === "Notices" ? "There are no current notices." : "New events will be shared here."}</p>}</section>;
  return <section className={"live-content live-content-" + mode} aria-live="polite">
    <div className="live-content-heading"><div><div className="section-kicker">{mode === "documents" ? "Public information" : "Updates from Metropolitan"}</div><h2 className="display">{heading}</h2></div>{mode === "home" && <Link className="arrow-link" href="/news-events">All updates <ArrowUpRight size={15} /></Link>}</div>
    {!loaded ? <p className="live-content-empty">Loading the latest from school…</p> : mode === "news" ? <div className="news-streams">{renderGroup("Notices", "From the school office", notices)}{renderGroup("Events", "Coming together", events)}</div> : mode === "documents" ? items.length ? <div className="live-content-grid">{items.map((item, index) => <ContentCard key={item.type + "-" + item.id} item={item} index={index} reduceMotion={reduceMotion} />)}</div> : <p className="live-content-empty">School documents will appear here when published. For a current document, please contact the school office.</p> : <>
      {notices.length > 1 && <div className="notice-ticker" aria-label="Latest school notices"><span className="notice-ticker-label">School notices</span><div className="notice-ticker-window"><div className={"notice-ticker-track" + (reduceMotion ? " reduced-motion" : "")}>{[...notices, ...notices].map((notice, index) => <span className="notice-ticker-entry" key={notice.id + "-" + index}><b>{notice.title}</b>{notice.body && <span>{notice.body}</span>}</span>)}</div></div><Link href="/news-events" aria-label="View all notices">↗</Link></div>}
      {items.length ? <div className="live-content-grid">{items.map((item, index) => <ContentCard key={item.type + "-" + item.id} item={item} index={index} reduceMotion={reduceMotion} />)}</div> : <p className="live-content-empty">School notices and events will appear here when published.</p>}
    </>}
  </section>;
}
