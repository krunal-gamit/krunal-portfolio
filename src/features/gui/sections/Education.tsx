import { useEffect, useRef } from "react";
import { GraduationCap, MapPin } from "lucide-react";
import { useApp } from "../../../app/AppProvider";
import { education } from "../../../data/education";
import { gsap } from "../gsapSetup";

export function Education() {
  const { reducedMotion } = useApp();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-edu-reveal]", {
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
      id="education"
      ref={sectionRef}
      className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-20 md:px-8 md:py-24"
    >
      <div
        data-edu-reveal
        className="mb-3 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase"
      >
        05 / Education
      </div>
      <h2
        data-edu-reveal
        className="mb-10 font-display text-[clamp(30px,4.5vw,46px)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink"
      >
        Academic <span className="text-green">background</span>
      </h2>

      <div
        data-edu-reveal
        className="divide-y divide-white/[0.08] rounded-3xl border border-white/[0.08] bg-[#0b100c]/80"
      >
        {education.map((edu) => (
          <div
            key={edu.id}
            className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8"
          >
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-green">
                <GraduationCap className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {edu.institution}
                </h3>
                <div className="mt-1 text-[15px] text-ink-muted">{edu.degree}</div>
                {edu.location && (
                  <div className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11.5px] text-ink-dim">
                    <MapPin className="size-3" strokeWidth={1.8} aria-hidden="true" />
                    <span>{edu.location}</span>
                  </div>
                )}
              </div>
            </div>

            <span className="self-start rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1 font-mono text-[11.5px] text-green-bright tabular-nums sm:self-center">
              {edu.period}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
