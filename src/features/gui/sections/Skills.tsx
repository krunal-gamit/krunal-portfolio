import { Code2, Cpu, Wrench } from "lucide-react";
import { skills } from "../../../data/skills";
import { HorizontalReel } from "../HorizontalReel";

function CategoryIcon({ category }: { category: string }) {
  if (category.toLowerCase().includes("operating")) {
    return <Cpu className="size-4 text-green" strokeWidth={1.85} aria-hidden="true" />;
  }
  if (category.toLowerCase().includes("tool")) {
    return <Wrench className="size-4 text-green" strokeWidth={1.85} aria-hidden="true" />;
  }
  return <Code2 className="size-4 text-green" strokeWidth={1.85} aria-hidden="true" />;
}

export function Skills() {
  return (
    <HorizontalReel
      id="skills"
      eyebrow="03 / Skills"
      heading={
        <>
          Tools &amp; <span className="text-green">technologies</span>
        </>
      }
      subtitle="Languages, frameworks, databases, cloud platforms, and creative tools I work with."
      itemCount={skills.length}
      scrollStepPx={420}
      pinOnScroll
    >
      {skills.map((group) => (
        <div
          key={group.category}
          className="flex w-[84vw] max-w-[490px] shrink-0 snap-start flex-col rounded-3xl border border-white/[0.08] bg-[#0b100c]/85 p-6 transition-colors duration-200 hover:border-green/35 sm:w-[400px] md:w-[470px] md:p-8"
        >
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl border border-green/25 bg-green/[0.08]">
                <CategoryIcon category={group.category} />
              </span>
              <h3 className="font-display text-lg font-semibold text-ink">
                {group.category}
              </h3>
            </div>
            <span className="font-mono text-[11px] text-ink-dim tabular-nums">
              {group.items.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {group.items.map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 font-mono text-[12px] text-ink/90 transition-colors hover:border-green/40 hover:text-green-bright"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </HorizontalReel>
  );
}
