import { useState } from "react";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { experience } from "../../../data/experience";
import { HorizontalReel } from "../HorizontalReel";

export function Experience() {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(experience.map((job) => job.id))
  );

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <HorizontalReel
      id="experience"
      eyebrow="02 / Experience"
      heading={
        <>
          Where I&apos;ve <span className="text-green">worked</span>
        </>
      }
      subtitle="Keep scrolling down — cards glide sideways, then continue below."
      itemCount={experience.length}
      scrollStepPx={480}
      pinOnScroll
    >
      {experience.map((job, index) => {
        const isOpen = expanded.has(job.id);
        const detailsId = `experience-details-${job.id}`;
        return (
          <article
            key={job.id}
            className="flex w-[86vw] max-w-[560px] shrink-0 snap-start flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0b100c]/85 p-6 transition-colors duration-200 hover:border-green/35 sm:w-[460px] md:w-[540px] md:p-8"
          >
            <div>
              <div className="mb-6 flex items-center justify-between gap-3">
                <span className="font-mono text-[11.5px] font-medium text-green tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-ink-muted tabular-nums">
                  {job.period}
                </span>
              </div>

              <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink">
                {job.organization}
              </h3>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-medium text-green-bright">{job.role}</span>
                <span className="inline-flex items-center gap-1 text-ink-dim">
                  <MapPin className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
                  <span>{job.location}</span>
                </span>
              </div>

              {isOpen && (
                <ul
                  id={detailsId}
                  className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 font-body text-[14.5px] leading-[1.65] text-ink-muted"
                >
                  {job.responsibilities.map((r, i) => (
                    <li
                      key={i}
                      className="relative pl-4 before:absolute before:top-[0.65em] before:left-0 before:size-1 before:rounded-full before:bg-green/80 before:content-['']"
                    >
                      {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={() => toggleExpand(job.id)}
                aria-expanded={isOpen}
                aria-controls={detailsId}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                {isOpen ? (
                  <>
                    <ChevronUp className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Hide details</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>Show details</span>
                  </>
                )}
              </button>
            </div>
          </article>
        );
      })}
    </HorizontalReel>
  );
}
