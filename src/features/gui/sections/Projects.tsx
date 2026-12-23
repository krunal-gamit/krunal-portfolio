import { useEffect, useRef } from "react";
import { ArrowUpRight, FolderGit2, Monitor } from "lucide-react";
import { useApp } from "../../../app/AppProvider";
import { projects } from "../../../data/projects";
import { isSafeUrl } from "../../../utils/links";
import { HorizontalReel } from "../HorizontalReel";
import { gsap } from "../gsapSetup";

export function Projects() {
  const { setMode, reducedMotion } = useApp();
  const emptyRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = emptyRef.current;
    if (!section || reducedMotion || projects.length > 0) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-projects-reveal]", {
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
    }, emptyRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (projects.length === 0) {
    return (
      <section
        id="projects"
        ref={emptyRef}
        className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-20 md:px-8 md:py-24"
      >
        <div
          data-projects-reveal
          className="mb-3 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase"
        >
          04 / Projects
        </div>
        <h2
          data-projects-reveal
          className="mb-8 font-display text-[clamp(30px,4.5vw,46px)] leading-[1.08] font-semibold tracking-[-0.03em] text-ink"
        >
          Selected <span className="text-green">work</span>
        </h2>

        <div
          data-projects-reveal
          className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-dashed border-white/[0.14] bg-[#0b100c]/60 p-8 md:flex-row md:items-center md:p-10"
        >
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-green/25 bg-green/[0.08] text-green">
              <FolderGit2 className="size-6" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink">
                Project showcase in progress
              </h3>
              <p className="mt-1.5 max-w-[520px] text-[15px] leading-[1.65] text-ink-muted">
                Real project records will appear here as a horizontal showcase
                once details are configured — no placeholder case studies.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMode("cli")}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-5 py-2.5 font-mono text-xs text-ink transition-colors hover:border-green/50 hover:text-green-bright"
          >
            <Monitor className="size-3.5 text-green" strokeWidth={2} aria-hidden="true" />
            <span>Open KRUNAL_OS</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <HorizontalReel
      id="projects"
      eyebrow="04 / Projects"
      heading={
        <>
          Selected <span className="text-green">work</span>
        </>
      }
      subtitle="Scroll down to glide through projects."
      itemCount={projects.length}
      scrollStepPx={480}
      pinOnScroll
    >
      {projects.map((project, index) => (
        <article
          key={project.id}
          className="flex w-[86vw] max-w-[460px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0b100c]/85 transition-colors duration-200 hover:border-green/40 sm:w-[420px]"
        >
          {isSafeUrl(project.image) ? (
            <img
              src={project.image}
              alt={project.title}
              className="aspect-[16/10] w-full object-cover"
              loading="lazy"
            />
          ) : null}

          <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
            <div>
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-green">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span className="text-ink-dim">{project.role}</span>
              </div>
              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                {project.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.65] text-ink-muted">
                {project.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-ink-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {(isSafeUrl(project.liveUrl) || isSafeUrl(project.repositoryUrl)) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-4">
                {isSafeUrl(project.liveUrl) ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-green-bright hover:text-green"
                  >
                    <span>Live demo</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  </a>
                ) : null}
                {isSafeUrl(project.repositoryUrl) ? (
                  <a
                    href={project.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted hover:text-green-bright"
                  >
                    <span>Repository</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </article>
      ))}
    </HorizontalReel>
  );
}
