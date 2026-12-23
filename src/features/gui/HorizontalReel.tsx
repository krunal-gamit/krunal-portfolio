import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "../../app/AppProvider";
import { gsap, ScrollTrigger } from "./gsapSetup";

interface HorizontalReelProps {
  id?: string;
  eyebrow: string;
  heading: React.ReactNode;
  subtitle?: string;
  itemCount: number;
  scrollStepPx?: number;
  /** When true, scrolling vertically down pins the section and glides cards horizontally with GSAP ScrollTrigger. */
  pinOnScroll?: boolean;
  children: React.ReactNode;
}

function StandardHorizontalReel({
  id,
  eyebrow,
  heading,
  subtitle,
  itemCount,
  scrollStepPx = 420,
  children
}: Omit<HorizontalReelProps, "pinOnScroll">) {
  const { reducedMotion } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(itemCount > 1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-reel-header]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 86%",
          once: true
        }
      });

      const cards = Array.from(track.children) as HTMLElement[];
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: track,
            start: "top 88%",
            once: true
          }
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);
    setProgress(maxScroll > 0 ? el.scrollLeft / maxScroll : 1);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      observer?.disconnect();
    };
  }, [updateScrollState, itemCount]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(scrollStepPx, Math.max(280, Math.round(el.clientWidth * 0.78)));
    el.scrollBy({
      left: direction * step,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className="mx-auto max-w-[1140px] scroll-mt-24 px-5 py-16 md:px-8 md:py-20"
    >
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div data-reel-header className="mb-2.5 font-mono text-[11px] tracking-[0.14em] text-green uppercase">
            {eyebrow}
          </div>
          <h2 data-reel-header className="font-display text-[clamp(24px,2.8vw,32px)] leading-[1.15] font-medium tracking-[-0.025em] text-ink">
            {heading}
          </h2>
          {subtitle && (
            <p data-reel-header className="mt-2.5 max-w-[520px] font-body text-[14.5px] leading-[1.65] text-ink-muted">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3 self-start sm:self-end">
          <span className="hidden font-mono text-[11px] tracking-[0.06em] text-ink-dim md:inline">
            Scroll →
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canPrev}
              aria-label={`Scroll ${eyebrow} left`}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.03] text-ink transition-all duration-150 hover:border-green/50 hover:bg-green/10 hover:text-green-bright disabled:cursor-default disabled:opacity-30 disabled:hover:border-white/[0.12] disabled:hover:bg-white/[0.03] disabled:hover:text-ink"
            >
              <ChevronLeft className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canNext}
              aria-label={`Scroll ${eyebrow} right`}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.03] text-ink transition-all duration-150 hover:border-green/50 hover:bg-green/10 hover:text-green-bright disabled:cursor-default disabled:opacity-30 disabled:hover:border-white/[0.12] disabled:hover:bg-white/[0.03] disabled:hover:text-ink"
            >
              <ChevronRight className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-bright"
        tabIndex={0}
        aria-label={`${eyebrow} horizontal list`}
      >
        {children}
      </div>

      {(canPrev || canNext) && (
        <div className="mt-6 h-px w-full overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
          <div
            className="h-full rounded-full bg-green/70 transition-[width] duration-150"
            style={{ width: `${Math.max(18, Math.round(progress * 100))}%` }}
          />
        </div>
      )}
    </section>
  );
}

function PinnedGsapReel({
  id,
  eyebrow,
  heading,
  subtitle,
  children
}: Omit<HorizontalReelProps, "pinOnScroll" | "itemCount" | "scrollStepPx">) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
    let lastScrollWidth = track.scrollWidth;
    let refreshTimer: number | null = null;

    const mm = gsap.matchMedia();

    mm.add("all", () => {
      const headerEls = section.querySelectorAll("[data-reel-header]");
      if (headerEls.length > 0) {
        gsap.from(headerEls, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true
          }
        });
      }
    });

    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = getDistance();
      if (distance <= 24) return;

      const scrollTween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(1, getDistance() + 140)}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
          }
        }
      });

      const cards = Array.from(track.children) as HTMLElement[];
      cards.forEach((card, idx) => {
        if (idx === 0) return;
        gsap.from(card, {
          scale: 0.94,
          y: 14,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card,
            containerAnimation: scrollTween,
            start: "left 96%",
            end: "left 55%",
            scrub: true
          }
        });
      });
    });

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            const nextWidth = track.scrollWidth;
            if (nextWidth === lastScrollWidth) return;
            lastScrollWidth = nextWidth;
            if (refreshTimer !== null) {
              window.clearTimeout(refreshTimer);
            }
            refreshTimer = window.setTimeout(() => {
              ScrollTrigger.refresh();
              refreshTimer = null;
            }, 120);
          })
        : null;
    observer?.observe(track);

    return () => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      observer?.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative flex min-h-dvh scroll-mt-16 flex-col justify-center overflow-x-clip py-16 md:py-20"
    >
      <div className="mx-auto mb-8 flex w-full max-w-[1140px] flex-col gap-4 px-5 md:mb-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <div
            data-reel-header
            className="mb-3 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase"
          >
            {eyebrow}
          </div>
          <h2
            data-reel-header
            className="font-display text-[clamp(24px,2.8vw,32px)] leading-[1.15] font-medium tracking-[-0.025em] text-ink"
          >
            {heading}
          </h2>
          {subtitle && (
            <p
              data-reel-header
              className="mt-3 max-w-[540px] font-body text-[15px] leading-[1.65] text-ink-muted"
            >
              {subtitle}
            </p>
          )}
        </div>

        <div
          data-reel-header
          className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.08em] text-ink-dim"
        >
          <span>Scroll down to glide</span>
          <span className="text-green">→</span>
        </div>
      </div>

      <div ref={viewportRef} className="w-full overflow-x-clip">
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-6 px-5 md:px-[max(2rem,calc((100vw-1140px)/2+2rem))] will-change-transform"
        >
          {children}
        </div>
      </div>

      <div className="mx-auto mt-8 w-full max-w-[1140px] px-5 md:px-8">
        <div className="h-px w-full overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
          <div
            ref={progressBarRef}
            className="h-full origin-left rounded-full bg-green/75"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}

export function HorizontalReel({ pinOnScroll = false, ...props }: HorizontalReelProps) {
  const { reducedMotion } = useApp();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(min-width: 768px)").matches
      : true
  );

  useEffect(() => {
    if (!pinOnScroll || typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(min-width: 768px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [pinOnScroll]);

  if (pinOnScroll && isDesktop && !reducedMotion) {
    return <PinnedGsapReel {...props} />;
  }

  return <StandardHorizontalReel {...props} />;
}
