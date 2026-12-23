import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Menu, Monitor, X } from "lucide-react";
import { useApp } from "../../app/AppProvider";
import { skills } from "../../data/skills";
import { gsap, ScrollTrigger } from "./gsapSetup";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Skills } from "./sections/Skills";
import { Projects } from "./sections/Projects";
import { Education } from "./sections/Education";
import { Certifications } from "./sections/Certifications";
import { Community } from "./sections/Community";
import { Contact } from "./sections/Contact";

const NAV_ITEMS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" }
] as const;

export function GuiPortfolio() {
  const { profile, setMode, reducedMotion } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [currentYear] = useState(() => new Date().getFullYear());
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const allSkills = skills.flatMap((group) => group.items);
  const marqueeItems = [...allSkills, ...allSkills];

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero motion-graphics entrance timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-eyebrow]", { y: 14, opacity: 0, duration: 0.5 })
        .from(
          "[data-hero-line]",
          { yPercent: 105, opacity: 0, duration: 0.72, stagger: 0.1 },
          "-=0.28"
        )
        .from("[data-hero-lead]", { y: 18, opacity: 0, duration: 0.55 }, "-=0.4")
        .from("[data-hero-cta]", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08 }, "-=0.35");

      // Subtle slow ambient glow drift
      gsap.to("[data-ambient-orb]", {
        x: 34,
        y: -22,
        scale: 1.08,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });

      // Top hairline page scroll progress bar
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15
          }
        });
      }
    }, rootRef);

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = [...NAV_ITEMS.map((item) => item.id), "education"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const scrollToSection = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div ref={rootRef} className="relative flex min-h-screen flex-col bg-[#060906] text-ink">
      {/* Subtle ambient page backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          data-ambient-orb
          className="absolute -top-24 left-[12%] h-[420px] w-[520px] rounded-full opacity-55 blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(139, 255, 0, 0.1) 0%, transparent 68%)"
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(45% 40% at 88% 12%, rgba(44, 108, 86, 0.14) 0%, transparent 65%), radial-gradient(50% 45% at 50% 100%, rgba(28, 72, 46, 0.1) 0%, transparent 70%)"
          }}
        />
      </div>

      {/* GSAP-scrubbed hairline scroll progress bar */}
      <div
        ref={progressBarRef}
        className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-green/80"
        style={{ transform: "scaleX(0)" }}
        aria-hidden="true"
      />

      {/* Floating modern pill header */}
      <header className="sticky top-0 z-40 px-4 pt-3 pb-2 md:px-6 md:pt-4">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 rounded-full border border-white/[0.09] bg-[#090e0a]/75 px-4 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl backdrop-saturate-150 md:px-5">
          <a
            href="#hero"
            className="flex items-center gap-2 font-display text-sm font-semibold tracking-[-0.01em] text-ink hover:text-green-bright"
          >
            <span className="flex size-7 items-center justify-center rounded-full border border-green/35 bg-green/10 font-pixel text-lg leading-none text-green">
              KG
            </span>
            <span className="hidden sm:inline">{profile.name}</span>
          </a>

          <nav
            id="site-nav"
            aria-label="Main navigation"
            className={`fixed top-0 right-0 z-40 flex h-dvh w-[270px] flex-col justify-center gap-2 border-l border-white/[0.1] bg-[#080d09]/96 p-8 backdrop-blur-2xl transition-transform duration-300 ease-out motion-reduce:transition-none md:static md:h-auto md:w-auto md:translate-x-0 md:flex-row md:items-center md:gap-1 md:border-l-0 md:bg-transparent md:p-0 md:backdrop-blur-none ${
              mobileMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-full px-3.5 py-2 font-sans text-[13.5px] transition-colors duration-150 md:py-1.5 ${
                    isActive
                      ? "bg-white/[0.1] font-medium text-ink"
                      : "text-ink-muted hover:bg-white/[0.05] hover:text-ink"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMode("cli");
              }}
              aria-label="Switch to KRUNAL_OS"
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-green/35 bg-green/10 px-4 py-2 font-mono text-xs font-medium text-green-bright transition-colors duration-150 hover:border-green hover:bg-green hover:text-bg md:mt-0 md:ml-2 md:min-h-8 md:px-3.5 md:py-1.5"
            >
              <Monitor className="size-3.5" strokeWidth={2} aria-hidden="true" />
              <span>OS</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="site-nav"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="relative z-50 flex size-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-ink md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu className="size-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
        {/* Editorial Hero with clipped GSAP line reveal */}
        <section
          id="hero"
          className="mx-auto max-w-[1240px] scroll-mt-24 px-5 pt-20 pb-16 md:px-8 md:pt-28 md:pb-24"
        >
          <div className="flex flex-col items-start gap-7">
            {profile.photoUrl ? (
              <img
                data-hero-eyebrow
                className="size-24 rounded-2xl border border-white/15 object-cover shadow-2xl md:size-28"
                src={profile.photoUrl}
                alt={profile.name}
              />
            ) : null}

            <div
              data-hero-eyebrow
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] tracking-[0.06em] text-ink-muted"
            >
              <span
                className="size-1.5 rounded-full bg-green shadow-[0_0_8px_rgba(139,255,0,0.85)]"
                aria-hidden="true"
              />
              <span>{profile.role}</span>
              <span className="text-white/20" aria-hidden="true">·</span>
              <span className="text-green-bright/90">{profile.focus.join(" & ")}</span>
            </div>

            <h1 className="max-w-[900px] font-display text-[clamp(42px,8vw,86px)] leading-[1.03] font-semibold tracking-[-0.035em] text-ink">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block">
                  Building thoughtful
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block">
                  <span className="text-green">digital</span> experiences.
                </span>
              </span>
            </h1>

            <p
              data-hero-lead
              className="max-w-[600px] font-body text-[clamp(16px,2vw,19px)] leading-[1.7] text-ink-muted"
            >
              Computer Science &amp; Engineering graduate from Nirma University
              crafting clean, responsive web applications across React.js,
              Next.js, and modern full-stack tooling.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                data-hero-cta
                type="button"
                onClick={() => scrollToSection("experience")}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-green px-6 py-3 font-display text-[15px] font-semibold text-bg transition-colors duration-150 hover:bg-green-bright"
              >
                <span>Explore experience</span>
                <ArrowDown className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                data-hero-cta
                type="button"
                onClick={() => setMode("cli")}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.03] px-6 py-3 font-display text-[15px] font-medium text-ink transition-colors duration-150 hover:border-green/50 hover:bg-green/10 hover:text-green-bright"
              >
                <Monitor className="size-4 text-green" strokeWidth={2} aria-hidden="true" />
                <span>Open KRUNAL_OS</span>
              </button>
            </div>
          </div>
        </section>

        {/* Subtle horizontal tech marquee */}
        <div
          className="group relative overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-4 select-none"
          aria-label="Core technologies"
        >
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#060906] to-transparent md:w-28" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#060906] to-transparent md:w-28" aria-hidden="true" />
          <div className="flex w-max animate-marquee items-center gap-8 group-hover:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:overflow-x-auto">
            {marqueeItems.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="inline-flex items-center gap-8 whitespace-nowrap font-mono text-[13px] tracking-[0.04em] text-ink-dim transition-colors hover:text-green-bright"
              >
                <span>{skill}</span>
                <span className="size-1 rounded-full bg-green/45" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>

        <About />
        <Experience />
        <Skills />
        <Projects />
        <Education />
        <Certifications />
        <Community />
        <Contact />
      </main>

      {/* Minimal editorial footer */}
      <footer className="relative z-10 border-t border-white/[0.07] px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-2xl leading-none text-green">KG</span>
            <span className="font-mono text-[12px] text-ink-dim">
              &copy; {currentYear} {profile.name}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-mono text-[12px]">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-muted transition-colors hover:text-green-bright"
              >
                LinkedIn
              </a>
            )}
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-muted transition-colors hover:text-green-bright"
              >
                GitHub
              </a>
            )}
            {profile.instagramUrl && (
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink-muted transition-colors hover:text-green-bright"
              >
                Instagram
              </a>
            )}
            <button
              type="button"
              onClick={() => setMode("cli")}
              aria-label="Switch to KRUNAL_OS"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-ink-muted transition-colors hover:border-green/50 hover:text-green-bright"
            >
              <Monitor className="size-3.5 text-green" strokeWidth={2} aria-hidden="true" />
              <span>Switch to OS</span>
            </button>
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="fixed right-5 bottom-5 z-50 flex size-11 items-center justify-center rounded-full border border-white/15 bg-[#0c120d]/90 text-green shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-150 hover:-translate-y-0.5 hover:border-green/60 hover:bg-green hover:text-bg"
        >
          <ArrowUp className="size-4" strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
