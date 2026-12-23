import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Copy,
  FolderOpen,
  Gift,
  LayoutGrid,
  ScanLine,
  Search,
  SlidersHorizontal,
  Sparkles,
  Terminal as TerminalIcon,
  Wifi
} from "lucide-react";
import type { Profile } from "../../types/portfolio";
import { useToast } from "../../app/AppProvider";
import { copyTextToClipboard } from "../../utils/clipboard";
import { getDayVerse, QUIET_VERSES } from "./gospelNotes";

interface ControlCenterProps {
  profile: Profile;
  scanlinesEnabled: boolean;
  onToggleScanlines: () => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
  onOpenSpotlight: () => void;
  onOpenTerminal: () => void;
  onOpenFinder: () => void;
  onOpenGui: () => void;
  onOpenStillness: () => void;
}

export function ControlCenterMenu({
  profile,
  scanlinesEnabled,
  onToggleScanlines,
  motionEnabled,
  onToggleMotion,
  onOpenSpotlight,
  onOpenTerminal,
  onOpenFinder,
  onOpenGui,
  onOpenStillness
}: ControlCenterProps) {
  const { addToast } = useToast();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stillnessOpen, setStillnessOpen] = useState(false);
  const [verseIndex, setVerseIndex] = useState(() => {
    const today = getDayVerse();
    const idx = QUIET_VERSES.findIndex((v) => v.reference === today.reference);
    return idx >= 0 ? idx : 0;
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const activeVerse = QUIET_VERSES[verseIndex];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(profile.email);
    if (ok) {
      setCopied(true);
      addToast("Email copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 1600);
    } else {
      addToast("Could not copy email.", "error");
    }
  };

  return (
    <div ref={containerRef} className="flex items-center sm:relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Open Control Center"
        title="Control Center"
        className={`inline-flex h-6 cursor-pointer items-center justify-center rounded px-1 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:px-1.5 ${
          open ? "bg-white/[0.14]" : ""
        }`}
      >
        <SlidersHorizontal className="size-3.5 text-ink/90" strokeWidth={2} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Control Center"
          className="animate-mac-open absolute top-8 right-2 z-50 w-[min(284px,calc(100vw-16px))] origin-top-right rounded-[20px] border border-white/[0.18] bg-[#0b120e]/92 p-3 font-sans text-ink shadow-[0_24px_60px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none sm:right-0 sm:w-[284px]"
        >
          <div className="grid grid-cols-2 gap-2.5">
            {/* Connection card */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-white/[0.05] p-3">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-full bg-green text-bg">
                  <Wifi className="size-3.5" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-semibold">Jesus</div>
                  <div className="text-[10px] text-green-bright/85">Connected</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenSpotlight();
                }}
                className="mt-3 flex w-full cursor-pointer items-center gap-1.5 rounded-xl bg-white/[0.07] px-2.5 py-1.5 text-[11px] font-medium text-ink transition-colors hover:bg-green/15 hover:text-green-bright"
              >
                <Search className="size-3" strokeWidth={2} aria-hidden="true" />
                <span>Spotlight</span>
                <span className="ml-auto font-mono text-[9.5px] text-ink-dim">⌘K</span>
              </button>
            </div>

            {/* Display toggles */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onToggleScanlines}
                aria-pressed={scanlinesEnabled}
                className={`flex flex-1 cursor-pointer items-center gap-2 rounded-2xl border p-2.5 text-left transition-colors ${
                  scanlinesEnabled
                    ? "border-green/45 bg-green/15 text-ink"
                    : "border-white/[0.1] bg-white/[0.04] text-ink-muted hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                    scanlinesEnabled ? "bg-green text-bg" : "bg-white/12 text-ink-dim"
                  }`}
                >
                  <ScanLine className="size-3" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-tight">
                  Scanlines
                  <span className="block text-[9.5px] font-normal text-ink-dim">
                    {scanlinesEnabled ? "On" : "Off"}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleMotion}
                aria-pressed={motionEnabled}
                className={`flex flex-1 cursor-pointer items-center gap-2 rounded-2xl border p-2.5 text-left transition-colors ${
                  motionEnabled
                    ? "border-green/45 bg-green/15 text-ink"
                    : "border-white/[0.1] bg-white/[0.04] text-ink-muted hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                    motionEnabled ? "bg-green text-bg" : "bg-white/12 text-ink-dim"
                  }`}
                >
                  <Sparkles className="size-3" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-tight">
                  Motion
                  <span className="block text-[9.5px] font-normal text-ink-dim">
                    {motionEnabled ? "Full" : "Reduced"}
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Quiet Focus / Stillness tile */}
          <div className="mt-2.5 rounded-2xl border border-white/[0.1] bg-white/[0.04] p-2.5">
            <button
              type="button"
              onClick={() => setStillnessOpen((prev) => !prev)}
              aria-expanded={stillnessOpen}
              className="flex w-full cursor-pointer items-center gap-2.5 text-left"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.1] text-green-bright">
                <Gift className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-semibold text-ink">
                  Stillness
                </div>
                <div className="text-[9.5px] text-ink-dim">
                  Focus · {activeVerse.reference}
                </div>
              </div>
              <ChevronRight
                className={`size-3.5 shrink-0 text-ink-dim transition-transform duration-150 ${
                  stillnessOpen ? "rotate-90 text-green-bright" : ""
                }`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>
            {stillnessOpen && (
              <div className="mt-2 border-t border-white/[0.08] pt-2 text-[10.5px] leading-snug">
                <p className="italic text-ink-muted">“{activeVerse.text}”</p>
                <div className="mt-1.5 flex items-center justify-between text-[10px]">
                  <span className="text-ink-dim">{activeVerse.reference}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onOpenStillness();
                      }}
                      className="cursor-pointer rounded px-1.5 py-0.5 font-mono text-[9.5px] text-green transition-colors hover:bg-green/12 hover:text-green-bright"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerseIndex((prev) => (prev + 1) % QUIET_VERSES.length)}
                      className="cursor-pointer rounded px-1.5 py-0.5 font-mono text-[9.5px] text-green-bright/85 transition-colors hover:bg-white/[0.08] hover:text-green-bright"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick app switcher */}
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenTerminal();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2.5 text-[10.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <TerminalIcon className="size-4 text-green" strokeWidth={1.9} aria-hidden="true" />
              <span>Terminal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenFinder();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2.5 text-[10.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <FolderOpen className="size-4 text-green-bright" strokeWidth={1.9} aria-hidden="true" />
              <span>Finder</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenGui();
              }}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.04] py-2.5 text-[10.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
            >
              <LayoutGrid className="size-4 text-ink" strokeWidth={1.9} aria-hidden="true" />
              <span>GUI</span>
            </button>
          </div>

          {/* Quick copy email */}
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-[11.5px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
          >
            <span className="truncate">{profile.email}</span>
            {copied ? (
              <Check className="size-3.5 shrink-0 text-green" strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <Copy className="size-3.5 shrink-0 text-green/85" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
