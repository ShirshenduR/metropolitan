import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArrowLink, Hero } from "@/components/Hero";
import { Discovery } from "@/components/Discovery";
import { LiveSchoolContent } from "@/components/LiveSchoolContent";
import { img } from "@/lib/site";
export default function Home() {
  return (
    <>
      <Hero />
      <section id="welcome" className="section-pad">
        <div className="container intro-grid">
          <div className="reveal">
            <div className="section-kicker">Welcome to Metropolitan</div>
            <h2 className="display intro-title">
              More than
              <br />a school.
              <br />
              <em>A beginning.</em>
            </h2>
          </div>
          <div className="intro-copy reveal">
            <p>
              Every child carries a world within. We believe education should
              give that world the confidence to unfold.
            </p>
            <p
              style={{
                fontSize: 17,
                fontFamily: "var(--sans)",
                color: "#6c6760",
                lineHeight: 1.8,
              }}
            >
              Since 1994, Metropolitan School has brought learning and character
              together in Gorakhpur. A child-friendly environment. A community
              of possibility. A belief, at the heart of it all:{" "}
              <strong style={{ color: "var(--plum)", fontWeight: 500 }}>
                we mould lives.
              </strong>
            </p>
            <ArrowLink href="/about">Get to know us</ArrowLink>
          </div>
        </div>
      </section>
      <section className="section-pad director-feature">
        <div className="container director-feature-grid">
          <div className="image-frame director-photo reveal">
            <Image
              src="/images/director.jpg"
              alt="Mr. Shravan Gambhir, Director of Metropolitan School"
              fill
              sizes="(max-width: 800px) 100vw, 38vw"
            />
          </div>
          <div className="director-copy reveal">
            <div className="section-kicker">From the Director’s desk</div>
            <h2 className="display">Mr. Shravan<br /><em>Gambhir</em></h2>
            <p className="director-role">Director · Metropolitan School</p>
            <p>
              Aspiring and striving for excellence in all spheres, Metropolitan
              endeavours for excellence in body, excellence in mind and
              excellence in spirit.
            </p>
            <a className="arrow-link" href="mailto:director@metropolitanschool.edu.in">
              Contact the Director <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>
      <section className="section-pad home-updates">
        <div className="container">
          <LiveSchoolContent mode="home" />
        </div>
      </section>
      <section className="legacy section-pad">
        <div className="container legacy-grid">
          <div className="legacy-year reveal">
            1994
            <span
              style={{
                display: "block",
                font: "11px var(--sans)",
                letterSpacing: ".2em",
                textTransform: "uppercase",
                marginTop: 28,
                color: "rgba(255,255,255,.6)",
              }}
            >
              The year our story began
            </span>
          </div>
          <div className="legacy-copy reveal">
            <div className="eyebrow">A legacy of purpose</div>
            <h2>
              Growing minds.
              <br />
              <em>Shaping lives.</em>
            </h2>
            <p>
              Established under the aegis of the Late Sardar Amarjeet Singh
              Memorial Educational Society, Metropolitan’s ambition is an
              education that reaches the body, mind and spirit.
            </p>
            <ArrowLink href="/history">Our story</ArrowLink>
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container split-section">
          <div className="image-frame split-image reveal">
            <Image
              src={img.library}
              alt="Metropolitan students studying together in the library"
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
            />
            <span className="image-note">Space to think. Room to become.</span>
          </div>
          <div className="split-text reveal">
            <div className="section-kicker">The Metropolitan way</div>
            <h2 className="display">
              Learning for
              <br />
              <em>life.</em>
            </h2>
            <p>
              Knowledge matters. So do integrity, compassion and a sense of
              responsibility. Our educational philosophy brings these
              together—widening horizons while building character.
            </p>
            <p>
              We aim to shape sensitive, grounded, conscious and capable
              individuals who can contribute to a forward-looking society.
            </p>
            <ArrowLink href="/academics">Explore learning</ArrowLink>
          </div>
        </div>
      </section>
      <section className="academic-strip section-pad">
        <div className="container">
          <div className="section-head reveal">
            <div>
              <div className="section-kicker">An education with depth</div>
              <h2 className="display">
                Foundations for
                <br />
                <em>what comes next.</em>
              </h2>
            </div>
            <p>
              English-medium, co-educational learning in a CISCE-affiliated 10+2
              school.
            </p>
          </div>
          <div className="programme-grid">
            <div className="programme reveal">
              <span className="programme-number">01</span>
              <h3>Early discovery</h3>
              <p>
                A dedicated kindergarten activity room gives young learners
                space to play, discover and create.
              </p>
            </div>
            <div className="programme reveal">
              <span className="programme-number">02</span>
              <h3>ICSE</h3>
              <p>
                A secondary programme for Classes IX and X. Confirm current
                subject choices with the school.
              </p>
              <Link className="programme-link" href="/icse">
                Explore ICSE <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="programme reveal">
              <span className="programme-number">03</span>
              <h3>ISC</h3>
              <p>
                Humanities, Commerce and Science are listed for senior secondary
                study, subject to annual availability.
              </p>
              <Link className="programme-link" href="/isc">
                Explore ISC <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <div style={{ marginTop: 35 }}>
            <ArrowLink href="/academics">Discover our academics</ArrowLink>
          </div>
        </div>
      </section>
      <section className="campus-feature">
        <div className="image-frame">
          <Image
            data-parallax
            src={img.aerial}
            alt="Aerial photographs of the Metropolitan School campus and grounds"
            fill
            sizes="100vw"
          />
        </div>
        <div className="container campus-feature-copy reveal">
          <div className="eyebrow" style={{ color: "#e7bf74" }}>
            A place of our own
          </div>
          <h2 className="display">
            Room to explore.
            <br />
            <em>Space to belong.</em>
          </h2>
          <p>Discover the spaces that make a Metropolitan day.</p>
          <ArrowLink href="/facilities">Explore the campus</ArrowLink>
        </div>
      </section>
      <section className="section-pad">
        <div className="container">
          <div className="section-head reveal">
            <div>
              <div className="section-kicker">Life at Metropolitan</div>
              <h2 className="display">
                Their talents.
                <br />
                <em>Their stage.</em>
              </h2>
            </div>
            <p>
              Beyond the classroom, the school day offers opportunities to move,
              create and connect.
            </p>
          </div>
          <div className="tile-grid">
            <Link href="/sports" className="tile reveal">
              <Image
                src={img.sports}
                alt="Students taking part in school sports"
                fill
                sizes="(max-width:800px) 100vw, 33vw"
              />
              <div className="tile-label">
                <span>Body & spirit</span>
                <h3>Play with purpose</h3>
              </div>
            </Link>
            <Link href="/activities" className="tile reveal">
              <Image
                src={img.dance}
                alt="Students performing a dance"
                fill
                sizes="(max-width:800px) 100vw, 33vw"
              />
              <div className="tile-label">
                <span>Expression & creativity</span>
                <h3>Find your rhythm</h3>
              </div>
            </Link>
            <Link href="/gallery" className="tile reveal">
              <Image
                src={img.activity}
                alt="A young student taking part in a school activity"
                fill
                sizes="(max-width:800px) 100vw, 33vw"
              />
              <div className="tile-label">
                <span>Wonder & discovery</span>
                <h3>Let curiosity lead</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <Discovery />
      <section className="quote-block">
        <div className="container reveal">
          <div className="section-kicker">Our philosophy</div>
          <blockquote>
            “Excellence in body,
            <br />
            excellence in mind
            <br />
            <em>and excellence in spirit.”</em>
          </blockquote>
          <cite>Metropolitan School · Gorakhpur</cite>
        </div>
      </section>
      <section className="section-pad home-gallery">
        <div className="container">
          <div className="section-head reveal">
            <div>
              <div className="section-kicker">A glimpse of school life</div>
              <h2 className="display">See the moments<br /><em>that make us.</em></h2>
            </div>
            <ArrowLink href="/gallery">Explore the photo gallery</ArrowLink>
          </div>
          <div className="gallery-teaser">
            {[
              [img.cultural, "Students celebrating together"],
              [img.activity, "A moment of learning and discovery"],
              [img.sports, "Students taking part in school sports"],
            ].map(([src, alt], index) => (
              <Link className="reveal" href="/gallery" key={src}>
                <Image src={src} alt={alt} fill sizes="(max-width:800px) 90vw, 34vw" />
                <span className="gallery-teaser-label">0{index + 1} · View gallery ↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container split-section reverse">
          <div className="image-frame split-image reveal">
            <Image
              src={img.students}
              alt="A Metropolitan student receiving recognition at school"
              fill
              sizes="(max-width:800px) 100vw, 50vw"
            />
          </div>
          <div className="split-text reveal">
            <div className="section-kicker">Moments worth remembering</div>
            <h2 className="display">
              Every story
              <br />
              <em>starts here.</em>
            </h2>
            <p>
              From everyday discoveries to shared celebrations, see Metropolitan
              through moments of discovery, performance and school life.
            </p>
            <ArrowLink href="/gallery">View the gallery</ArrowLink>
          </div>
        </div>
      </section>
      <section className="container film-section">
        <div className="section-head reveal">
          <div>
            <div className="section-kicker">Meet our campus</div>
            <h2 className="display">
              A different
              <br />
              <em>perspective.</em>
            </h2>
          </div>
          <p>Take a moment to explore the Metropolitan campus from above.</p>
        </div>
        <video
          className="campus-film"
          controls
          playsInline
          preload="none"
          poster="/media/campus-film.jpg"
        >
          <source src="/media/campus-film.mp4" type="video/mp4" />
          Your browser cannot play this video.
        </video>
      </section>
      <section className="cta-band">
        <div className="container cta-inner reveal">
          <div>
            <div className="eyebrow">Your next chapter</div>
            <h2>
              Let’s begin
              <br />
              <em>the conversation.</em>
            </h2>
          </div>
          <Link href="/admissions" className="button-dark">
            Enquire about admissions <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
