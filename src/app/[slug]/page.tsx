import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { LiveSchoolContent } from "@/components/LiveSchoolContent";
import { ArrowLink } from "@/components/Hero";
import { branches, pages } from "@/lib/site";
type Props = { params: Promise<{ slug: string }> };
// Static export: only the slugs in `pages` exist; any other URL reaches the API's 404 fallback.
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = pages[slug];
  return page
    ? {
        title: slug === "our-institutions" ? "Our branches" : page.title,
        description:
          slug === "our-institutions"
            ? "Find Metropolitan School’s campuses and early learning centre in Gorakhpur."
            : page.intro,
        alternates: { canonical: "/" + slug },
        openGraph: {
          title: `${page.title} · Metropolitan School`,
          description: page.intro,
          images: [page.image],
        },
      }
    : {};
}
export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  const isContact = slug === "contact";
  const isBranches = slug === "our-institutions";
  const isAdmission = slug === "admissions";
  const isNews = slug === "news-events";
  const isDocuments = slug === "mandatory-disclosures" || slug === "policies";
  return (
    <article className={"page-" + slug}>
      {!isNews && <section className={"page-hero " + (isBranches ? "branch-hero" : "")}>
        <div className="container">
          {!isBranches && (
            <>
              <div className="section-kicker">{page.eyebrow}</div>
              <h1 className="display">{page.title}</h1>
              <p>{page.intro}</p>
            </>
          )}
          {isBranches && <h1 className="sr-only">Our branches</h1>}
          <div className="page-hero-media image-frame">
            <Image
              src={page.image}
              alt={page.caption}
              fill
              priority
              sizes="100vw"
            />
            <span className="page-hero-caption">{page.caption}</span>
          </div>
        </div>
      </section>}
      {!isBranches && !isNews && (
        <section id="stories" className="story-list">
          <div className="container">
            {page.stories.map((story, i) => (
            <div className="story-row reveal" key={story.title}>
              <span className="story-index">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2>{story.title}</h2>
              <p>{story.body}</p>
              {story.image && (
                <Image
                  src={story.image}
                  alt={story.alt || story.title}
                  width={1280}
                  height={720}
                  sizes="(max-width:800px) 100vw, 70vw"
                />
              )}
            </div>
            ))}
          </div>
        </section>
      )}
      {isNews && <div className="container live-content-page"><LiveSchoolContent mode="news" /></div>}
      {isDocuments && <div className="container live-content-page"><LiveSchoolContent mode="documents" /></div>}
      {isAdmission && (
        <section className="container faq-list">
          <div className="section-kicker">Before you apply</div>
          <h2>A little clarity for your next step.</h2>
          <details>
            <summary>How do I begin an application?</summary>
            <p>
              Contact the school for the current registration form, prospectus
              and fee schedule. Registration
              does not guarantee admission; admission decisions rest with the
              Principal.
            </p>
          </details>
          <details>
            <summary>Can we enquire about a campus visit?</summary>
            <p>
              Yes. Use the enquiry form below or call the school to ask about
              arranging a visit. Please confirm a suitable time with the office
              before travelling.
            </p>
          </details>
          <details>
            <summary>Where can I confirm subjects and fees?</summary>
            <p>
              The school office can confirm the current year’s availability,
              subject combinations, fees and admission requirements. Please
              request these details before making an application or payment.
            </p>
          </details>
        </section>
      )}
      {isAdmission && (
        <section className="container form-wrap">
          <div className="form-aside">
            <div className="section-kicker">
              Tell us what you’re looking for
            </div>
            <h2>Let’s talk about what comes next.</h2>
            <p>
              Ask a question, find out about the current admissions process or
              request a campus visit. The school will confirm current
              availability and requirements.
            </p>
            <p>
              <a className="arrow-link" href="tel:+919838786999">
                +91 98387 86999 <ArrowUpRight size={15} />
              </a>
            </p>
          </div>
          <EnquiryForm />
        </section>
      )}
      {isContact && (
        <section className="container contact-detail">
          <div>
            <div className="section-kicker">Location</div>
            <h2 className="display">Visit our campus.</h2>
            <p>
              11th km stone, Gorakhpur–Maharajganj Highway, about 3 km past
              Medical College; village Parasia, Medical College Road, Gulhariya
              Bazar, Gorakhpur, Uttar Pradesh, India.
            </p>
            <a className="arrow-link" href={branches[0].map} target="_blank" rel="noreferrer">
              Open map <ArrowUpRight size={15} />
            </a>
          </div>
          <div>
            <div className="section-kicker">Get in touch</div>
            <h2 className="display">We’re listening.</h2>
            <p>
              <a href="tel:+919838786999">+91 98387 86999</a>
            </p>
            <p>
              <a href="mailto:contact@metropolitanschool.edu.in">
                contact@metropolitanschool.edu.in
              </a>
            </p>
            <p>
              <a href="mailto:director@metropolitanschool.edu.in">
                director@metropolitanschool.edu.in
              </a>
            </p>
          </div>
        </section>
      )}
      {(isContact || isBranches) && (
        <section className="container location-directory">
          {!isBranches && (
            <div className="section-head">
              <div>
                <div className="section-kicker">Our school family</div>
                <h2 className="display">Three places<br/><em>to learn and grow.</em></h2>
              </div>
            </div>
          )}
          {branches.map((branch, i) => (
            <div className="location-row" key={branch.name}>
              <span className="location-index">{String(i + 1).padStart(2, "0")}</span>
              <div><div className="eyebrow">{branch.label}</div><h3>{branch.name}</h3></div>
              <p>{branch.address}</p>
              <a className="arrow-link" href={branch.map} target="_blank" rel="noreferrer">Open Google Maps <ArrowUpRight size={15}/></a>
              <iframe
                className="branch-map"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${branch.name}, ${branch.address}`)}&output=embed`}
                title={`Map for ${branch.name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ))}
        </section>
      )}
      {slug === "disclosures" && (
        <section className="container disclosure-links">
          <Link href="/mandatory-disclosures">
            Mandatory disclosures <ArrowUpRight />
          </Link>
          <Link href="/policies">
            Policies & parent information <ArrowUpRight />
          </Link>
        </section>
      )}
      <section className="cta-band">
        <div className="container cta-inner reveal">
          <div>
            <div className="eyebrow">Metropolitan School · Gorakhpur</div>
            <h2>
              We mould
              <br />
              <em>lives.</em>
            </h2>
          </div>
          <ArrowLink href="/admissions">Begin a conversation</ArrowLink>
        </div>
      </section>
    </article>
  );
}
