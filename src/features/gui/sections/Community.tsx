import { useEffect, useRef } from "react";
import { HeartHandshake } from "lucide-react";
import { useApp } from "../../../app/AppProvider";
import { community } from "../../../data/community";
import { gsap } from "../gsapSetup";

export function Community() {
  const { reducedMotion } = useApp();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-comm-reveal]", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 84%",
          once: true
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="community"
      ref={sectionRef}
      className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-20 md:px-8 md:py-24"
    >
      <div
        data-comm-reveal
        className="mb-3 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase"
      >
        07 / Community
      </div>
      <h2
        data-comm-reveal
        className="mb-10 font-display text-[clamp(30px,4.5vw,46px)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink"
      >
        Beyond <span className="text-green">code</span>
      </h2>

      <div data-comm-reveal className="space-y-4">
        {community.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-5 rounded-3xl border border-white/[0.08] bg-[#0b100c]/80 p-7 md:flex-row md:items-start md:justify-between md:p-9"
          >
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl border border-green/25 bg-green/[0.08] text-green">
                <HeartHandshake className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {item.organization}
                </h3>
                <p className="mt-2 max-w-[680px] font-body text-[15.5px] leading-[1.7] text-ink-muted">
                  {item.description}
                </p>
              </div>
            </div>

            <span className="self-start rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 font-mono text-[11.5px] text-green-bright tabular-nums">
              {item.period}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
