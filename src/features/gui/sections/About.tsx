import { useEffect, useRef } from "react";
import { Download, GraduationCap } from "lucide-react";
import { useApp } from "../../../app/AppProvider";
import { experience } from "../../../data/experience";
import { skills } from "../../../data/skills";
import { certifications } from "../../../data/certifications";
import { education } from "../../../data/education";
import { gsap } from "../gsapSetup";

export function About() {
  const { profile, reducedMotion } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const totalSkills = skills.reduce((sum, group) => sum + group.items.length, 0);
  const primaryEdu = education[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-about-card]", {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 82%",
          once: true
        }
      });

      const counters = section.querySelectorAll<HTMLElement>("[data-count-to]");
      counters.forEach((el) => {
        const target = Number(el.dataset.countTo ?? 0);
        const pad = Number(el.dataset.countPad ?? 0);
        const state = { val: 0 };
        gsap.to(state, {
          val: target,
          duration: 1.05,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true
          },
          onUpdate: () => {
            const rounded = Math.round(state.val);
            el.textContent = pad > 0 ? String(rounded).padStart(pad, "0") : String(rounded);
          }
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-20 md:px-8 md:py-24"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left editorial bio card */}
        <div
          data-about-card
          className="flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0b100c]/80 p-7 backdrop-blur-sm md:p-10 lg:col-span-7"
        >
          <div>
            <div className="mb-4 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase">
              01 / About
            </div>
            <h2 className="mb-6 font-display text-[clamp(30px,4.5vw,44px)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink">
              Design-minded engineering,{" "}
              <span className="text-ink-muted">built to last.</span>
            </h2>
            <p className="font-body text-[16.5px] leading-[1.8] text-ink-muted">
              {profile.summary}
            </p>
          </div>

          {profile.resumeUrl ? (
            <div className="mt-8">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-green px-6 py-2.5 font-display text-sm font-semibold text-bg transition-colors hover:bg-green-bright hover:text-bg"
              >
                <Download className="size-4" strokeWidth={2.2} aria-hidden="true" />
                <span>Download resume</span>
              </a>
            </div>
          ) : null}
        </div>

        {/* Right Bento stat tiles from real data */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div data-about-card className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b100c]/80 p-5">
              <div
                data-count-to={experience.length}
                data-count-pad={2}
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-green-bright tabular-nums md:text-4xl"
              >
                {String(experience.length).padStart(2, "0")}
              </div>
              <div className="mt-1.5 font-mono text-[11px] tracking-[0.06em] text-ink-dim uppercase">
                Roles
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b100c]/80 p-5">
              <div
                data-count-to={totalSkills}
                data-count-pad={0}
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-green-bright tabular-nums md:text-4xl"
              >
                {totalSkills}
              </div>
              <div className="mt-1.5 font-mono text-[11px] tracking-[0.06em] text-ink-dim uppercase">
                Skills
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b100c]/80 p-5">
              <div
                data-count-to={certifications.length}
                data-count-pad={2}
                className="font-display text-3xl font-semibold tracking-[-0.03em] text-green-bright tabular-nums md:text-4xl"
              >
                {String(certifications.length).padStart(2, "0")}
              </div>
              <div className="mt-1.5 font-mono text-[11px] tracking-[0.06em] text-ink-dim uppercase">
                Certs
              </div>
            </div>
          </div>

          {primaryEdu && (
            <div
              data-about-card
              className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0b100c]/80 p-6 sm:col-span-2 lg:col-span-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.12em] text-ink-dim uppercase">
                  Education
                </span>
                <GraduationCap className="size-4 text-green/80" strokeWidth={1.8} aria-hidden="true" />
              </div>
              <div className="mt-4">
                <div className="font-display text-lg font-semibold text-ink">
                  {primaryEdu.institution}
                </div>
                <div className="mt-1 text-sm text-ink-muted">{primaryEdu.degree}</div>
                <div className="mt-2 font-mono text-[11.5px] text-green/85 tabular-nums">
                  {primaryEdu.location} · {primaryEdu.period}
                </div>
              </div>
            </div>
          )}

          <div
            data-about-card
            className="rounded-2xl border border-white/[0.08] bg-[#0b100c]/80 p-6 sm:col-span-1"
          >
            <div className="font-mono text-[11px] tracking-[0.12em] text-ink-dim uppercase">
              Core Focus
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.focus.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-green/25 bg-green/[0.07] px-3 py-1 font-mono text-[11.5px] text-green-bright"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
