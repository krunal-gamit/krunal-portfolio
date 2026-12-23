import { Award } from "lucide-react";
import { certifications } from "../../../data/certifications";
import { HorizontalReel } from "../HorizontalReel";

export function Certifications() {
  return (
    <HorizontalReel
      id="certifications"
      eyebrow="06 / Certifications"
      heading={
        <>
          Credentials &amp; <span className="text-green">learning</span>
        </>
      }
      itemCount={certifications.length}
      scrollStepPx={380}
    >
      {certifications.map((cert, index) => (
        <div
          key={cert.id}
          className="flex w-[84vw] max-w-[380px] shrink-0 snap-start flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#0b100c]/85 p-6 transition-colors duration-200 hover:border-green/35 sm:w-[350px] md:p-7"
        >
          <div>
            <div className="mb-5 flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-xl border border-green/25 bg-green/[0.08] text-green">
                <Award className="size-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-mono text-[11px] text-ink-dim tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="font-display text-lg leading-snug font-semibold text-ink">
              {cert.name}
            </h3>
          </div>

          <div className="mt-5 font-mono text-[11.5px] text-ink-dim">
            {cert.issuer ? cert.issuer : "Certification"}
            {cert.year ? ` · ${cert.year}` : ""}
          </div>
        </div>
      ))}
    </HorizontalReel>
  );
}
