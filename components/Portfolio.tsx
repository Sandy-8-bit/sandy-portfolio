"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import {
  person,
  experience,
  education,
  skills,
  patent,
  projects,
} from "@/data/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);
const labels = ["About", "Work", "Patent", "Contact"];
const links = ["#hello", "#work", "#patent", "#contact"];
const monograms: Record<string, string> = {
  React: "Re",
  "Next.js": "Nx",
  TypeScript: "Ts",
  Tailwind: "Tw",
  ShadCN: "Sh",
  GSAP: "Gs",
  "React-Motion": "Rm",
  "TanStack Query": "Tq",
  NestJS: "Ns",
  "Express.js": "Ex",
  FastAPI: "Fa",
  PostgreSQL: "Pg",
  MongoDB: "Mg",
  Redis: "Rd",
  MySQL: "My",
  WebRTC: "Rt",
  WebSockets: "Ws",
  "Git/GitHub": "Gh",
  Figma: "Fg",
  Docker: "Dk",
  Postman: "Pm",
  Insomnia: "In",
  Vercel: "Vc",
  Render: "Rn",
  AWS: "Aw",
};

function PersonImage({ portrait = false }: { portrait?: boolean }) {
  const [failed, setFailed] = useState(false);
  // Fall back to the illustration if a portrait cannot be loaded.
  return (
    <Image
      width={portrait ? 260 : 1146}
      height={portrait ? 400 : 1373}
      unoptimized
      src={
        failed
          ? "/images/me2.png"
          : portrait
            ? "/images/portrait-cutout.png"
            : "/images/me.png"
      }
      onError={() => setFailed(true)}
      alt={
        portrait
          ? "Illustrated portrait of Santhosh"
          : "Portrait of Santhosh"
      }
    />
  );
}

export default function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [loaded, setLoaded] = useState(false);
  const reduce = useReducedMotion();

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(".reveal", { clearProps: "all" });
        return;
      }
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (pointer: fine)", () => {
        const lenis = new Lenis({ lerp: 0.09 });
        lenisRef.current = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          lenisRef.current = null;
          lenis.destroy();
        };
      });
      ScrollTrigger.config({ ignoreMobileResize: true });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(0 100% 0 0)", rotate: -1 },
          {
            clipPath: "inset(0 0% 0 0)",
            rotate: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
          },
        );
      });
      gsap.utils.toArray<HTMLElement>(".skill-group, .job, .education-card").forEach((element) => {
        gsap.fromTo(element,
          { clipPath: "inset(0 0 100% 0)", rotationX: -5, transformOrigin: "top center" },
          { clipPath: "inset(0 0 0% 0)", rotationX: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 92%" } },
        );
      });
      gsap.to(".progress-line", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
      gsap.to(".hero-word", {
        yPercent: 16,
        rotate: -2,
        ease: "none",
        scrollTrigger: {
          trigger: "#top",
          start: "center center",
          end: "bottom top",
          scrub: true,
        },
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("portfolio-seen") === "yes";
      sessionStorage.setItem("portfolio-seen", "yes");
    } catch {
      /* Storage may be disabled. */
    }
    const timer = window.setTimeout(
      () => setLoaded(true),
      seen || reduce ? 0 : 1300,
    );
    return () => window.clearTimeout(timer);
  }, [reduce]);

  const projectOpen = active !== null;

  useEffect(() => {
    if (!projectOpen) return;
    lenisRef.current?.stop();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(
      () => dialog.current?.querySelector<HTMLButtonElement>("button")?.focus(),
      50,
    );
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "Tab" && dialog.current) {
        const items = Array.from(
          dialog.current.querySelectorAll<HTMLElement>(
            'button, a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (!items.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
      document.removeEventListener("keydown", key);
      opener.current?.focus();
    };
  }, [projectOpen]);

  const openProject = (index: number, target: HTMLElement) => {
    opener.current = target;
    setActive(index);
    navigator.vibrate?.(8);
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };
  const project = active === null ? null : projects[active];

  return (
    <div ref={root} className="site-shell">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="paper-texture" aria-hidden="true" />
      <div className="progress-line" aria-hidden="true" />
      <AnimatePresence>
        {!loaded && (
          <motion.div
            className="preloader"
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6 }}
            aria-hidden="true"
          >
            <span>
              SVP<span className="red">.</span>
            </span>
            <small>LOADING THE GOOD STUFF &nbsp; ✳</small>
          </motion.div>
        )}
      </AnimatePresence>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Santhosh V P home">
          SVP<span>.</span>
        </a>
        <span className="topbar-note">
          AVAILABLE FOR INTERESTING IDEAS <i />
        </span>
        <button
          className="menu-toggle"
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-controls="navigation"
        >
          {menu ? "CLOSE" : "MENU"} <span>{menu ? "×" : "+"}</span>
        </button>
        <nav
          id="navigation"
          className={menu ? "nav open" : "nav"}
          aria-label="Main navigation"
        >
          {labels.map((label, i) => (
            <a key={label} href={links[i]} onClick={() => setMenu(false)}>
              {label}
              <sup>0{i + 1}</sup>
            </a>
          ))}
        </nav>
      </header>
      <main id="main">
        <section id="top" className="hero section-pad">
          <div className="eyebrow hero-meta">
            <span>
              FULL-STACK DEVELOPER
              <br />
              BASED IN TAMIL NADU, INDIA
            </span>
            <span>
              PORTFOLIO / 2026
              <br />
              SCROLL TO EXPLORE ↓
            </span>
          </div>
          <div className="hero-title-wrap">
            <p className="hand hero-intro">Hello, internet. I’m Santhosh!</p>
            <h1 className="hero-word" aria-label="Portfolio">
              <span>PORT</span>
              <span>
                F
                <span className="avatar-letter">
                  <Image
                    src="/images/avatar-illustration.svg"
                    width={200}
                    height={200}
                    alt=""
                    priority
                  />
                </span>
                LIO
              </span>
            </h1>
            <div className="hero-scribble">
              <Image src="/doodles/arrow.svg" width={150} height={90} alt="" />
              <span className="hand">a little creativity!</span>
            </div>
          </div>
          <div className="hero-bottom">
            <p>
              CREATIVE DEVELOPMENT
              <br />
              <strong>WITH A HUMAN TOUCH.</strong>
            </p>
            <div className="glyphs" aria-hidden="true">
              ✳ ✦ ♣
            </div>
            <p>
              DESIGN-MINDED CODE.
              <br />
              <strong>BUILT TO MAKE AN IMPACT.</strong>
            </p>
          </div>
          <div className="hero-index">
            <span>01 / 06</span>
            <span>THE INTRODUCTION</span>
            <span>↓</span>
          </div>
        </section>
        <section id="hello" className="about section-pad section-border">
          <div className="section-kicker">
            <span>01 / A LITTLE ABOUT ME</span>
            <span>THE PERSON BEHIND THE PIXELS ✳</span>
          </div>
          <div className="about-grid">
            <div>
              <h2 className="display reveal">
                HELLO<span className="red">.</span>
              </h2>
              <p className="about-lead">
                I build things
                <br />
                <em>for the web.</em>
              </p>
              <p className="body-copy">
                Hi, I’m Santhosh V P. {person.summary}
              </p>
              <a className="text-link" href="#contact">
                MORE ABOUT WORKING TOGETHER <span>↗</span>
              </a>
            </div>
            <div className="photo-column">
              <div className="selection-box">
                <div className="photo-backdrop">
                  <span className="photo-cross">✳</span>
                  <PersonImage />
                </div>
                <span className="dimension">1080 × 1920</span>
                {Array.from({ length: 8 }, (_, i) => (
                  <i key={i} className={`handle h${i}`} />
                ))}
              </div>
              <p className="hand photo-note">
                A developer with
                <br />a creative streak ↗
              </p>
            </div>
            <div className="about-aside">
              <span className="stamp-small">
                GOOD IDEAS
                <br />
                LIVE HERE ↗
              </span>
              <p>STRATEGY, DESIGN & DEVELOPMENT — ALL IN ONE PLACE.</p>
              <span className="big-star">✳</span>
            </div>
          </div>
          <div className="resume-grid">
            <div className="skills-block">
              <div className="subheading">
                <span>01A / THE TOOLKIT</span>
                <h3 className="reveal">
                  SKILLS<span className="red">.</span>
                </h3>
              </div>
              {Object.entries(skills).map(([group, items]) => (
                <div className="skill-group" key={group}>
                  <h4>
                    {group} <span>↘</span>
                  </h4>
                  <div className="tiles">
                    {items.map((item) => (
                      <motion.button
                        whileTap={
                          reduce
                            ? {}
                            : { scaleX: 1.12, scaleY: 0.88, rotate: 5 }
                        }
                        className="tile"
                        title={item}
                        aria-label={item} aria-pressed={selectedSkill === item}
                        key={item}
                        onClick={() =>
                          setSelectedSkill(selectedSkill === item ? "" : item)
                        }
                      >
                        <b>{monograms[item]}</b>
                        <span>{item}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="skill-selection" aria-live="polite">
                {selectedSkill || "A FEW OF MY FAVOURITE TOOLS ↗"}
              </p>
            </div>
            <div className="resume-right">
              <div className="subheading">
                <span>01B / WHERE I’VE BEEN</span>
                <h3 className="reveal">
                  EXPERIENCE<span className="red">.</span>
                </h3>
              </div>
              <div className="timeline">
                {experience.map((job) => (
                  <article className="job" key={job.company}>
                    <div className="job-top">
                      <span>{job.period}</span>
                      <span className="badge">{job.type}</span>
                    </div>
                    <h4>{job.role}</h4>
                    <p className="job-company">{job.company}</p>
                    <ul>
                      {job.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <div className="education">
                <div className="subheading">
                  <span>01C / THE FOUNDATION</span>
                  <h3 className="reveal">
                    EDUCATION<span className="red">.</span>
                  </h3>
                </div>
                <div className="education-card">
                  <div>
                    <span className="mono">{education.period}</span>
                    <h4>{education.degree}</h4>
                    <p>{education.school}</p>
                  </div>
                  <div className="cgpa">
                    <span>CGPA</span>
                    <strong>{education.cgpa}</strong>
                    <span>OUT OF 10</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="band" className="band" aria-label="Santhosh V P">
          <div className="band-marquee" aria-hidden="true">
            <span>SANTHOSH V P ✳ SANTHOSH V P ✳&nbsp;</span>
            <span>SANTHOSH V P ✳ SANTHOSH V P ✳&nbsp;</span>
          </div>
          <div className="band-person">
            <PersonImage portrait />
          </div>
          <div className="band-label">
            <span>
              FULL STACK
              <br />
              DEVELOPER
            </span>
            <span>
              MAKING THE WEB
              <br />A LITTLE MORE HUMAN.
            </span>
          </div>
        </section>
        <section id="work" className="work section-pad">
          <div className="section-kicker">
            <span>02 / THINGS I’VE MADE</span>
            <span>SELECTED PROJECTS, 2024—2026</span>
          </div>
          <div className="work-heading">
            <h2 className="display reveal">
              SELECTED
              <br />
              WORK<span className="red">.</span>
            </h2>
            <p className="hand">
              A little bit of
              <br />
              everything ↙
            </p>
          </div>
          <div className="project-grid">
            {projects.map((item, i) => (
              <motion.button
                whileTap={reduce ? {} : { scale: 0.97, rotate: 0 }}
                className={`polaroid project-${i}`}
                key={item.id}
                onClick={(e) => openProject(i, e.currentTarget)}
              >
                <span className="tape" />
                <span className={`project-art art-${i}`}>
                  <span className="art-index">0{i + 1} / SELECTED WORK</span>
                  <span className="art-symbol">
                    {["C↗", "◎", "P/", "H+", "✳", "C→"][i]}
                  </span>
                  <span className="art-foot">
                    {item.org.toUpperCase()} — 2026
                  </span>
                </span>
                <span className="polaroid-bottom">
                  <span>
                    <small>
                      0{i + 1} / {item.org}
                    </small>
                    <strong>{item.title}</strong>
                  </span>
                  <span className="project-arrow">↗</span>
                </span>
              </motion.button>
            ))}
          </div>
          <p className="work-foot mono">
            GOOD WORK IS BUILT TO BE USED. &nbsp; ✳ &nbsp; TAP A PROJECT TO
            EXPLORE.
          </p>
        </section>
        <section id="patent" className="patent section-pad section-border">
          <div className="section-kicker">
            <span>03 / A LITTLE SOMETHING EXTRA</span>
            <span>IDEAS BEYOND THE SCREEN</span>
          </div>
          <div className="patent-grid">
            <div>
              <h2 className="display reveal">
                PUBLISHED
                <br />
                PATENT<span className="red">.</span>
              </h2>
              <p className="patent-copy">{patent.blurb}</p>
              <span className="hand">Imagination, made real. ↗</span>
            </div>
            <div className="foil-card">
              <span className="mono">INNOVATION / AUGMENTED REALITY</span>
              <div className="shirt" aria-hidden="true">
                <svg viewBox="0 0 200 200">
                  <path
                    d="M64 28 30 43 10 78l27 17 13-17v98h100V78l13 17 27-17-20-35-34-15c-5 13-17 20-36 20S69 41 64 28Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <circle
                    cx="100"
                    cy="110"
                    r="27"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <circle
                    cx="100"
                    cy="110"
                    r="17"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M100 74v72M64 110h72"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <div>
                <small>THE FUTURE IS WEARABLE</small>
                <h3>{patent.title}</h3>
              </div>
              <div className="published-stamp">
                PUBLISHED
                <br />
                <small>✳ &nbsp; PATENT &nbsp; ✳</small>
              </div>
            </div>
          </div>
        </section>
        <section id="contact" className="contact section-pad">
          <div className="section-kicker">
            <span>04 / HAVE A PROJECT IN MIND?</span>
            <span>LET’S MAKE SOMETHING GOOD</span>
          </div>
          <h2 className="display reveal">
            LET’S TALK<span className="red">.</span>
          </h2>
          <div className="contact-grid">
            <p className="contact-lead">
              Have a big idea?
              <br />
              <em>Let’s bring it to life.</em>
            </p>
            <div className="contact-list">
              <button onClick={copyEmail}>
                <span>EMAIL</span>
                <strong>{person.email}</strong>
                <b>{copied ? "COPIED ✓" : "COPY ↗"}</b>
              </button>
              <a href={`tel:${person.phone.replace(/\s/g, "")}`}>
                <span>PHONE</span>
                <strong>{person.phone}</strong>
                <b>↗</b>
              </a>
              <a href={person.linkedin} target="_blank" rel="noreferrer">
                <span>LINKEDIN</span>
                <strong>Let’s connect</strong>
                <b>↗</b>
              </a>
              <a href={person.github} target="_blank" rel="noreferrer">
                <span>GITHUB</span>
                <strong>See the code</strong>
                <b>↗</b>
              </a>
              <div>
                <span>LOCATION</span>
                <strong>{person.location}</strong>
                <b>✳</b>
              </div>
            </div>
          </div>
          <div className="footer-name" aria-hidden="true">
            SANTHOSH V P
          </div>
          <footer>
            <span>© 2026 SANTHOSH V P</span>
            <span>DESIGNED & BUILT WITH INTENTION ✳</span>
            <a href="#top">BACK TO TOP ↑</a>
          </footer>
        </section>
      </main>
      <AnimatePresence>
        {project && (
          <motion.div
            className="overlay"
            initial={
              reduce ? { opacity: 0 } : { clipPath: "circle(0% at 50% 100%)" }
            }
            animate={
              reduce ? { opacity: 1 } : { clipPath: "circle(150% at 50% 100%)" }
            }
            exit={
              reduce ? { opacity: 0 } : { clipPath: "circle(0% at 50% 100%)" }
            }
            onClick={() => setActive(null)}
          >
            <div
              className="project-dialog"
              data-lenis-prevent
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dialog-top">
                <span className="mono">PROJECT 0{(active ?? 0) + 1} / 06</span>
                <button
                  onClick={() => setActive(null)}
                  aria-label="Close project details"
                >
                  CLOSE ×
                </button>
              </div>
              <p className="mono red">
                {project.org.toUpperCase()} / SELECTED WORK
              </p>
              <h2 id="project-title">
                {project.title}
                <span className="red">.</span>
              </h2>
              <p className="dialog-summary">{project.summary}</p>
              <div className="dialog-details">
                <div>
                  <h3>THE DETAILS ↘</h3>
                  <ul>
                    {project.features.map((feature) => (
                      <li key={feature}>
                        <span>✓</span> {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>THE TOOLKIT ↘</h3>
                  <div className="chips">
                    {project.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="dialog-nav">
                <button
                  onClick={() =>
                    setActive(
                      ((active ?? 0) + projects.length - 1) % projects.length,
                    )
                  }
                >
                  ← PREVIOUS
                </button>
                <button
                  onClick={() =>
                    setActive(((active ?? 0) + 1) % projects.length)
                  }
                >
                  NEXT PROJECT →
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}







