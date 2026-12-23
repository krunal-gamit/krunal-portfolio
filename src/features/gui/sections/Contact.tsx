import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, Phone } from "lucide-react";
import { useApp, useToast } from "../../../app/AppProvider";
import { copyTextToClipboard } from "../../../utils/clipboard";
import { gsap } from "../gsapSetup";

export function Contact() {
  const { profile, reducedMotion } = useApp();
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-contact-reveal]", {
        y: 26,
        opacity: 0,
        duration: 0.72,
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

  const copyEmail = async () => {
    const ok = await copyTextToClipboard(profile.email);
    if (ok) {
      setCopied(true);
      addToast("Email copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      addToast("Could not copy email. Please copy it manually.", "error");
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="mx-auto max-w-[1240px] scroll-mt-24 px-5 pt-20 pb-28 md:px-8 md:pt-24 md:pb-32"
    >
      <div
        data-contact-reveal
        className="relative overflow-hidden rounded-[32px] border border-white/[0.1] bg-gradient-to-br from-[#0e160f]/95 via-[#090e0a]/95 to-[#0b1514]/95 p-8 md:p-14"
      >
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-green/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div
            data-contact-reveal
            className="mb-4 font-mono text-[11.5px] tracking-[0.14em] text-green uppercase"
          >
            08 / Contact
          </div>
          <h2
            data-contact-reveal
            className="max-w-[700px] font-display text-[clamp(32px,5.5vw,56px)] leading-[1.05] font-semibold tracking-[-0.03em] text-ink"
          >
            Let&apos;s build something{" "}
            <span className="text-green">thoughtful.</span>
          </h2>

          <a
            data-contact-reveal
            href={`mailto:${profile.email}`}
            onClick={() => addToast("Opening email client", "info")}
            className="mt-6 inline-block break-all font-display text-[clamp(20px,3.2vw,30px)] font-medium text-ink underline decoration-white/20 underline-offset-8 transition-colors hover:text-green-bright hover:decoration-green"
          >
            {profile.email}
          </a>

          <div
            data-contact-reveal
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href={`mailto:${profile.email}`}
              onClick={() => addToast("Opening email client", "info")}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-green px-6 py-3 font-display text-sm font-semibold text-bg transition-colors hover:bg-green-bright hover:text-bg"
            >
              <Mail className="size-4" strokeWidth={2.2} aria-hidden="true" />
              <span>Send email</span>
            </a>

            <button
              type="button"
              onClick={copyEmail}
              aria-label="Copy email address"
              className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-6 py-3 font-display text-sm font-medium text-ink transition-colors hover:border-green/50 hover:text-green-bright"
            >
              {copied ? (
                <>
                  <Check className="size-4 text-green" strokeWidth={2.2} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="size-4 text-green" strokeWidth={2} aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>

            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => addToast("Opening LinkedIn", "info")}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-3 font-mono text-xs text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </a>
            )}

            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => addToast("Opening GitHub", "info")}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-3 font-mono text-xs text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <span>GitHub</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </a>
            )}

            {profile.instagramUrl && (
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => addToast("Opening Instagram", "info")}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-3 font-mono text-xs text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <span>Instagram</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </a>
            )}

            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => addToast("Opening resume", "info")}
                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-3 font-mono text-xs text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
              >
                <span>Download Resume</span>
                <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </a>
            )}
          </div>

          {profile.showPhone && profile.phone && (
            <div
              data-contact-reveal
              className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-ink-dim"
            >
              <Phone className="size-3.5 text-green/80" strokeWidth={2} aria-hidden="true" />
              <span>{profile.phone}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
