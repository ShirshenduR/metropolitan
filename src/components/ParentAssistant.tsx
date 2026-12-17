"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, X } from "lucide-react";
import { branches } from "@/lib/site";

type ChatLink = { label: string; href: string };
type ChatMessage = { id: number; from: "parent" | "school"; text: string; links?: ChatLink[] };
type ContentItem = {
  title?: string;
  body?: string | null;
  publishedAt?: string | null;
  isPublished?: boolean;
};
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5080";
const starterQuestions = [
  "How do I enquire about admissions?",
  "Where are the branches?",
  "What is the school phone number?",
];

function textForLink(question: string) {
  return question.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeContent(payload: unknown): ContentItem[] {
  const rows = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && "items" in payload && Array.isArray(payload.items)
      ? payload.items
      : [];

  return rows.flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const row = value as Record<string, unknown>;
    const title = row.title ?? row.Title;
    const body = row.body ?? row.Body;
    const publishedAt = row.publishedAt ?? row.PublishedAt;
    const isPublished = row.isPublished ?? row.IsPublished;
    if (isPublished === false || typeof title !== "string") return [];
    return [{
      title,
      body: typeof body === "string" ? body : null,
      publishedAt: typeof publishedAt === "string" ? publishedAt : null,
      isPublished: typeof isPublished === "boolean" ? isPublished : true,
    }];
  });
}

function branchAnswer(question: string): ChatMessage {
  const q = textForLink(question);
  const selected = q.includes("sanskriti")
    ? branches.filter((branch) => branch.name.toLowerCase().includes("sanskriti"))
    : q.includes("surajkund")
      ? branches.filter((branch) => branch.name.toLowerCase().includes("surajkund"))
      : q.includes("main") || q.includes("gulhariya") || q.includes("medical college")
        ? branches.filter((branch) => branch.label === "Main campus")
        : branches;
  const descriptions = selected.map((branch) => `${branch.name} — ${branch.address}`).join("\n");
  return {
    id: Date.now() + 2,
    from: "school",
    text: `${descriptions}\n\nChoose “Open map” to get directions.`,
    links: selected.map((branch) => ({ label: `${branch.label}: Open map`, href: branch.map })),
  };
}

async function replyTo(question: string): Promise<ChatMessage> {
  const q = textForLink(question);
  const make = (text: string, links: ChatLink[] = []): ChatMessage => ({ id: Date.now() + 2, from: "school", text, links });

  if (/branch|branches|campus|location|address|map|direction|where is|where are|sanskriti|surajkund|gulhariya/.test(q)) {
    return branchAnswer(question);
  }
  if (/notice|event|latest|update|calendar|happening/.test(q)) {
    try {
      const [noticeResponse, eventResponse] = await Promise.all([
        fetch(`${API}/api/content/notice`, { cache: "no-store" }),
        fetch(`${API}/api/content/event`, { cache: "no-store" }),
      ]);
      const [noticePayload, eventPayload] = await Promise.all([
        noticeResponse.ok ? noticeResponse.json() as Promise<unknown> : [],
        eventResponse.ok ? eventResponse.json() as Promise<unknown> : [],
      ]);
      const notices = normalizeContent(noticePayload);
      const events = normalizeContent(eventPayload);
      const updates = [...notices, ...events]
        .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime())
        .slice(0, 3);
      const latest = updates.map((item) => `• ${item.title || "School update"}${item.body ? ` — ${item.body}` : ""}`).join("\n");
      return make(updates.length ? `Here are the latest published updates:\n${latest}` : "There are no notices or events published here right now. Please check the News & Events page or contact the school office for current updates.", [{ label: "News & events", href: "/news-events" }, { label: "Contact the school", href: "/contact" }]);
    } catch {
      return make("I can’t reach the live notice board right now. Please check the News & Events page or contact the school office.", [{ label: "News & events", href: "/news-events" }, { label: "Contact the school", href: "/contact" }]);
    }
  }
  if (/fee|fees|tuition|cost|charge|scholarship|seat availability|vacan/.test(q)) {
    return make("Fees, current vacancies and concessions can change by year and class. Please contact the school office so the team can share the current details.", [{ label: "Call +91 98387 86999", href: "tel:+919838786999" }, { label: "Admissions enquiry", href: "/admissions" }]);
  }
  if (/admission|apply|application|register|enrol|enroll|visit|campus tour/.test(q)) {
    return make("To ask about admissions, the current procedure or a campus visit, call +91 98387 86999 or email contact@metropolitanschool.edu.in. The school office can confirm this year’s availability, dates and documents.", [{ label: "Admissions information", href: "/admissions" }, { label: "Call the school", href: "tel:+919838786999" }, { label: "Email the school", href: "mailto:contact@metropolitanschool.edu.in" }]);
  }
  if (/phone|telephone|call|email|contact|office/.test(q)) {
    return make("You can reach Metropolitan School at +91 98387 86999 or contact@metropolitanschool.edu.in.", [{ label: "Call the school", href: "tel:+919838786999" }, { label: "Email the school", href: "mailto:contact@metropolitanschool.edu.in" }, { label: "Contact page", href: "/contact" }]);
  }
  if (/icse|isc|curriculum|class|grade|subject|stream|science|commerce|humanities|cisce/.test(q)) {
    return make("Metropolitan School is affiliated with CISCE and offers ICSE at Classes IX–X and ISC at Classes XI–XII. The school lists Humanities, Commerce and Science at ISC level; please contact the office to confirm current subject combinations and eligibility.", [{ label: "Academics", href: "/academics" }, { label: "ICSE", href: "/icse" }, { label: "ISC", href: "/isc" }]);
  }
  if (/document|disclosure|certificate|policy|prospectus/.test(q)) {
    return make("You can browse the school’s published documents and policies online. For a document that is not listed, the school office can help.", [{ label: "Mandatory disclosures", href: "/mandatory-disclosures" }, { label: "Policies", href: "/policies" }, { label: "Contact the school", href: "/contact" }]);
  }
  if (/sport|activity|activities|facility|facilities|library|lab|laborator|transport|bus|uniform|timing|hours/.test(q)) {
    return make("The website has information about academics, campus life and facilities. For current arrangements such as transport, uniform and school timings, please confirm with the school office.", [{ label: "Facilities", href: "/facilities" }, { label: "Campus life", href: "/campus" }, { label: "Contact the school", href: "/contact" }]);
  }
  return make("I can help with admissions, academics, branches, directions, notices and school documents. For a question that needs a current confirmation, call +91 98387 86999 or email contact@metropolitanschool.edu.in.", [{ label: "Admissions", href: "/admissions" }, { label: "Our branches", href: "/our-institutions" }, { label: "Contact", href: "/contact" }]);
}

export function ParentAssistant() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 1,
    from: "school",
    text: "Hello! I’m the Metropolitan School parent assistant. Ask me about admissions, academics, branches, directions, notices or school documents.",
    links: [{ label: "Admissions", href: "/admissions" }, { label: "Our branches", href: "/our-institutions" }],
  }]);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, busy]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function send(question: string) {
    const clean = question.trim();
    if (!clean || busy) return;
    setDraft("");
    setMessages((current) => [...current, { id: Date.now(), from: "parent", text: clean }]);
    setBusy(true);
    try {
      const answer = await replyTo(clean);
      setMessages((current) => [...current, answer]);
    } catch {
      setMessages((current) => [...current, {
        id: Date.now() + 2,
        from: "school",
        text: "I couldn’t prepare an answer just now. Please contact the school office at +91 98387 86999 or contact@metropolitanschool.edu.in.",
        links: [{ label: "Contact the school", href: "/contact" }],
      }]);
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <div className="parent-assistant">
      {open && (
        <section id="parent-assistant-dialog" className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title">
          <header className="assistant-header">
            <div className="assistant-avatar" aria-hidden="true"><MessageCircle size={18} /></div>
            <div className="assistant-heading"><strong id="assistant-title">Parent assistant</strong><span>Metropolitan School · Gorakhpur</span></div>
            <button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Close parent assistant"><X size={19} /></button>
          </header>
          <div className="assistant-messages" aria-live="polite" aria-label="Chat messages">
            {messages.map((message) => (
              <article className={`assistant-message assistant-message-${message.from}`} key={message.id}>
                <p>{message.text}</p>
                {message.links?.length ? <div className="assistant-links">{message.links.map((link) => <a key={`${message.id}-${link.href}`} href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}>{link.label}<ArrowUpRight size={13} /></a>)}</div> : null}
              </article>
            ))}
            {messages.length === 1 && <div className="assistant-suggestions">{starterQuestions.map((question) => <button type="button" key={question} onClick={() => void send(question)}>{question}</button>)}</div>}
            {busy && <p className="assistant-typing" role="status">Checking that for you…</p>}
            <div ref={end} />
          </div>
          <form className="assistant-composer" onSubmit={submit}>
            <label className="sr-only" htmlFor="assistant-input">Ask a question</label>
            <input id="assistant-input" ref={input} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Type your question…" maxLength={500} />
            <button type="submit" aria-label="Send message" disabled={!draft.trim() || busy}><Send size={17} /></button>
          </form>
          <div className="assistant-note">For current fee and admission details, please confirm with the school office.</div>
        </section>
      )}
      <button type="button" className={`assistant-launcher ${open ? "assistant-launcher-open" : ""}`} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="parent-assistant-dialog" aria-label={open ? "Close parent assistant" : "Chat with the parent assistant"}>
        {open ? <X size={22} /> : <><MessageCircle size={21} /><span>Ask us</span></>}
      </button>
    </div>
  );
}
