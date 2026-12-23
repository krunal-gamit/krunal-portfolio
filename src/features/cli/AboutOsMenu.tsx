import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, FolderOpen, LayoutGrid, Terminal as TerminalIcon } from "lucide-react";
import type { Profile } from "../../types/portfolio";
import { GOOD_NEWS_NOTE } from "./gospelNotes";

interface AboutOsMenuProps {
  profile: Profile;
  onOpenTerminal: () => void;
  onOpenFinder: () => void;
  onOpenGui: () => void;
  onOpenStillness: () => void;
}

export function AboutOsMenu({
  profile,
  onOpenTerminal,
  onOpenFinder,
  onOpenGui,
  onOpenStillness
}: AboutOsMenuProps) {
  const [open, setOpen] = useState(false);
  const [noteExpanded, setNoteExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    setOpen((prev) => {
      if (prev) setNoteExpanded(false);
      return !prev;
    });
  };

  return (
    <div ref={containerRef} className="flex items-center sm:relative">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="About iKG OS"
        title="About iKG OS"
        className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded px-1.5 font-pixel text-[17px] leading-none text-green transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:px-2 ${
          open ? "bg-white/[0.14]" : ""
        }`}
      >
        iKG
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="About iKG OS"
          className="animate-mac-open absolute top-8 left-2 z-50 w-[min(290px,calc(100vw-16px))] origin-top-left rounded-[20px] border border-white/[0.18] bg-[#0b120e]/94 p-4 font-sans text-ink shadow-[0_24px_60px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none sm:left-0 sm:w-[290px]"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl border border-green/35 bg-[#070b08]/90 font-pixel text-[22px] leading-none text-green shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)]">
              iKG
            </div>
            <div className="mt-2.5 font-display text-[15px] font-semibold tracking-[-0.01em] text-ink">
              iKG OS
            </div>
            <div className="text-[11px] text-ink-dim">
              {profile.name} · {profile.role}
            </div>
          </div>

          <div className="mt-3.5 space-y-1.5 border-y border-white/[0.08] py-3 text-[11.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-dim">Stack</span>
              <span className="text-ink-muted">React · TypeScript · Vite</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-dim">Built with</span>
              <span className="text-ink-muted">Curiosity &amp; gratitude</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-dim">Purpose</span>
              <span className="font-mono text-[11px] text-green-bright/90">
                Soli Deo Gloria
              </span>
            </div>
          </div>

          {/* Quiet expandable reference */}
          <div className="mt-2.5">
            <button
              type="button"
              onClick={() => setNoteExpanded((prev) => !prev)}
              aria-expanded={noteExpanded}
              className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-[11px] text-ink-dim transition-colors hover:bg-white/[0.06] hover:text-green-bright"
            >
              <span className="font-mono">{GOOD_NEWS_NOTE.reference}</span>
              {noteExpanded ? (
                <ChevronUp className="size-3.5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <ChevronDown className="size-3.5" strokeWidth={2} aria-hidden="true" />
              )}
            </button>

            {noteExpanded && (
              <div className="mt-1.5 space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.04] p-2.5 text-[11px] leading-relaxed text-ink-muted">
                <p className="italic text-ink/90">
                  “{GOOD_NEWS_NOTE.verse}”
                </p>
                <p className="text-[10.5px] text-ink-dim">
                  {GOOD_NEWS_NOTE.lines[1]}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenStillness();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[10.5px] text-green-bright transition-colors hover:text-green"
                >
                  <span>Open Stillness →</span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenTerminal();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2 text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <TerminalIcon className="size-3.5 text-green" strokeWidth={1.9} aria-hidden="true" />
              <span>Terminal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenFinder();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2 text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <FolderOpen className="size-3.5 text-green-bright" strokeWidth={1.9} aria-hidden="true" />
              <span>Finder</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenGui();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2 text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <LayoutGrid className="size-3.5 text-ink" strokeWidth={1.9} aria-hidden="true" />
              <span>GUI</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
