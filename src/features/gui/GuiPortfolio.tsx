import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  Menu,
  Monitor,
  Music2,
  X
} from "lucide-react";
import { useApp } from "../../app/AppProvider";
import { experience } from "../../data/experience";
import { education } from "../../data/education";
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
  const currentJob = experience[0];
  const primaryEducation = education[0];
  const featuredStack = [
    "React.js",
    "Next.js",
    "JavaScript",
    "Node.js",
    "PostgreSQL",
    "MongoDB"
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Minimal hero entrance timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero-eyebrow]", { y: 10, opacity: 0, duration: 0.45 })
        .from(
          "[data-hero-line]",
          { yPercent: 100, opacity: 0, duration: 0.62, stagger: 0.08 },
          "-=0.22"
        )
        .from("[data-hero-lead]", { y: 12, opacity: 0, duration: 0.48 }, "-=0.32")
        .from("[data-hero-cta]", { y: 10, opacity: 0, duration: 0.4, stagger: 0.06 }, "-=0.28")
        .from("[data-hero-panel]", { y: 16, opacity: 0, duration: 0.58 }, "-=0.42");

      // Subtle scrubbed scroll parallax on the hero
      gsap.to("[data-hero-content]", {
        y: -28,
        opacity: 0.35,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.4
        }
      });
      gsap.to("[data-hero-panel]", {
        y: 22,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.4
        }
      });

      // Scroll-drawn hairline dividers & subtle reveal blocks
      gsap.utils.toArray<HTMLElement>("[data-scroll-line]").forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: line,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.35
            }
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-scroll-fade]").forEach((block) => {
        gsap.from(block, {
          y: 16,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: block,
            start: "top 90%",
            once: true
          }
        });
      });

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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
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
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4 rounded-full border border-white/[0.09] bg-[#090e0a]/75 px-4 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl backdrop-saturate-150 md:px-5">
          <a
            href="#hero"
            className="flex items-center gap-2 font-display text-sm font-semibold tracking-[-0.01em] text-ink hover:text-green-bright"
          >
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full border border-green/35 bg-green/10 px-2 font-pixel text-[17px] leading-none text-green">
              iKG
            </span>
            <span className="truncate">{profile.name}</span>
          </a>

          {/* Desktop inline navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`rounded-full px-3.5 py-1.5 font-sans text-[13.5px] transition-colors duration-150 ${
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
              onClick={() => setMode("cli")}
              aria-label="Switch to iKG OS"
              className="ml-2 inline-flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-green/35 bg-green/10 px-3.5 py-1.5 font-mono text-xs font-medium text-green-bright transition-colors duration-150 hover:border-green hover:bg-green hover:text-bg"
            >
              <Monitor className="size-3.5" strokeWidth={2} aria-hidden="true" />
              <span>OS</span>
            </button>
          </nav>

          {/* Mobile quick actions */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMode("cli")}
              aria-label="Switch to iKG OS"
              className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-green/35 bg-green/10 px-3 font-mono text-[11px] font-medium text-green-bright transition-colors active:bg-green active:text-bg"
            >
              <Monitor className="size-3.5" strokeWidth={2} aria-hidden="true" />
              <span>OS</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-site-nav"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
            >
              {mobileMenuOpen ? (
                <X className="size-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Menu className="size-4" strokeWidth={2} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over navigation drawer (rendered outside backdrop-blur header so fixed fills full viewport) */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-250 md:hidden ${
          mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />

        <nav
          id="mobile-site-nav"
          aria-label="Mobile navigation"
          className={`absolute top-0 right-0 flex h-dvh w-[min(290px,82vw)] flex-col justify-between border-l border-white/[0.1] bg-[#070b08]/97 p-6 shadow-[-20px_0_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full border border-green/35 bg-green/10 px-2 font-pixel text-[17px] leading-none text-green">
                iKG
              </span>
              <span className="font-mono text-[11px] tracking-[0.1em] text-ink-dim uppercase">
                Menu
              </span>
            </div>
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink hover:border-green/45 hover:text-green-bright"
            >
              <X className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="my-auto flex flex-col gap-1.5 py-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 font-display text-[17px] transition-colors duration-150 ${
                    isActive
                      ? "bg-green/[0.1] font-medium text-green-bright"
                      : "text-ink-muted hover:bg-white/[0.05] hover:text-ink"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="size-1.5 rounded-full bg-green" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </div>

          <div className="space-y-4 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => {
                setMobileMenuOpen(false);
                setMode("cli");
              }}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-green px-4 py-2.5 font-display text-[13.5px] font-semibold text-bg transition-colors hover:bg-green-bright"
            >
              <Monitor className="size-4" strokeWidth={2.2} aria-hidden="true" />
              <span>Switch to iKG OS</span>
            </button>

            {(profile.linkedinUrl || profile.githubUrl || profile.instagramUrl) && (
              <div className="flex items-center justify-center gap-4 font-mono text-[11px] text-ink-dim">
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="text-ink-dim hover:text-green-bright"
                  >
                    LinkedIn
                  </a>
                )}
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="text-ink-dim hover:text-green-bright"
                  >
                    GitHub
                  </a>
                )}
                {profile.instagramUrl && (
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    className="text-ink-dim hover:text-green-bright"
                  >
                    Instagram
                  </a>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>

      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
        {/* Minimal two-column editorial Hero with subtle scroll parallax */}
        <section
          id="hero"
          className="mx-auto max-w-[1140px] scroll-mt-24 px-5 pt-16 pb-16 md:px-8 md:pt-24 md:pb-24"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div data-hero-content className="flex flex-col items-start gap-5 lg:col-span-7">
              {profile.photoUrl ? (
                <img
                  data-hero-eyebrow
                  className="size-16 rounded-xl border border-white/12 object-cover md:size-20"
                  src={profile.photoUrl}
                  alt={profile.name}
                />
              ) : null}

              <div
                data-hero-eyebrow
                className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-ink-dim uppercase"
              >
                <span
                  className="size-1.5 rounded-full bg-green"
                  aria-hidden="true"
                />
                <span>{profile.role}</span>
                {currentJob ? (
                  <>
                    <span className="text-white/20" aria-hidden="true">/</span>
                    <span className="text-ink-muted">
                      {currentJob.organization}, {currentJob.location}
                    </span>
                  </>
                ) : null}
              </div>

              <h1 className="max-w-[540px] font-display text-[clamp(28px,3.8vw,44px)] leading-[1.14] font-medium tracking-[-0.025em] text-ink">
                <span className="block overflow-hidden pb-0.5">
                  <span data-hero-line className="block">
                    Hi, I&apos;m Krunal — I build
                  </span>
                </span>
                <span className="block overflow-hidden pb-0.5">
                  <span data-hero-line className="block">
                    <span className="text-green">clean, thoughtful</span> web apps.
                  </span>
                </span>
              </h1>

              <p
                data-hero-lead
                className="max-w-[490px] font-body text-[clamp(14.5px,1.4vw,16px)] leading-[1.7] text-ink-muted"
              >
                Frontend-focused software developer working with React.js, Next.js,
                and Node.js — turning design and backend ideas into calm,
                responsive interfaces.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  data-hero-cta
                  type="button"
                  onClick={() => scrollToSection("experience")}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-green px-5 py-2 font-display text-[13.5px] font-semibold text-bg transition-colors duration-150 hover:bg-green-bright"
                >
                  <span>Experience</span>
                  <ArrowDown className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
                </button>
                <button
                  data-hero-cta
                  type="button"
                  onClick={() => setMode("cli")}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.025] px-5 py-2 font-display text-[13.5px] font-medium text-ink transition-colors duration-150 hover:border-green/45 hover:text-green-bright"
                >
                  <Monitor className="size-3.5 text-green" strokeWidth={2} aria-hidden="true" />
                  <span>iKG OS</span>
                </button>
                <button
                  data-hero-cta
                  type="button"
                  onClick={() => scrollToSection("contact")}
                  className="inline-flex min-h-10 items-center gap-1 px-2.5 py-2 font-display text-[13.5px] text-ink-muted transition-colors duration-150 hover:text-green-bright"
                >
                  <span>Contact</span>
                  <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {(profile.linkedinUrl || profile.githubUrl || profile.instagramUrl) && (
                <div
                  data-hero-cta
                  className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 font-mono text-[11.5px] text-ink-dim"
                >
                  {profile.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-dim transition-colors hover:text-green-bright"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="size-3" strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                  {profile.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-dim transition-colors hover:text-green-bright"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="size-3" strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                  {profile.instagramUrl && (
                    <a
                      href={profile.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-dim transition-colors hover:text-green-bright"
                    >
                      <span>Instagram</span>
                      <ArrowUpRight className="size-3" strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Minimal hairline profile summary card */}
            <div data-hero-panel className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090e0a]/75 backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5 font-mono text-[10.5px] text-ink-dim">
                  <span>ikg_profile.json</span>
                  <span className="flex items-center gap-1.5 text-green/90">
                    <span className="size-1.5 rounded-full bg-green" aria-hidden="true" />
                    <span>2022–Present</span>
                  </span>
                </div>

                <div className="divide-y divide-white/[0.06] px-5">
                  {currentJob && (
                    <div className="flex items-center gap-3 py-3.5">
                      <Briefcase className="size-4 shrink-0 text-green/80" strokeWidth={1.75} aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-dim uppercase">
                          Currently
                        </div>
                        <div className="text-[13.5px] font-medium text-ink">
                          {currentJob.role} · {currentJob.organization}
                        </div>
                      </div>
                    </div>
                  )}

                  {primaryEducation && (
                    <div className="flex items-center gap-3 py-3.5">
                      <GraduationCap className="size-4 shrink-0 text-ink-dim" strokeWidth={1.75} aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] tracking-[0.1em] text-ink-dim uppercase">
                          Education
                        </div>
                        <div className="text-[13.5px] font-medium text-ink">
                          {primaryEducation.institution} · {primaryEducation.degree}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 py-3.5">
                    <Music2 className="size-4 shrink-0 text-warning/80" strokeWidth={1.75} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] tracking-[0.1em] text-ink-dim uppercase">
                        Focus
                      </div>
                      <div className="text-[13px] text-ink-muted">
                        {featuredStack.join(" · ")}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMode("cli")}
                  className="flex w-full cursor-pointer items-center justify-between border-t border-white/[0.06] bg-white/[0.02] px-5 py-3 text-left font-mono text-[11.5px] text-green-bright/90 transition-colors hover:bg-green/[0.08]"
                >
                  <span>Explore interactive iKG OS</span>
                  <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Scroll-drawn hairline separator */}
        <div className="mx-auto max-w-[1140px] px-5 md:px-8" aria-hidden="true">
          <div data-scroll-line className="h-px w-full origin-left bg-gradient-to-r from-green/45 via-white/[0.12] to-transparent" />
        </div>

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
      <footer data-scroll-fade className="relative z-10 border-t border-white/[0.07] px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-2xl leading-none text-green">iKG</span>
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
              aria-label="Switch to iKG OS"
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
