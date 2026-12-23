import { useEffect, useRef, useState } from "react";
import { BatteryFull } from "lucide-react";

export function BatteryMenu() {
  const [open, setOpen] = useState(false);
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

  return (
    <div ref={containerRef} className="flex items-center sm:relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Battery 100% — Power Source: Grace"
        title="Battery: 100%"
        className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded px-1 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:px-1.5 ${
          open ? "bg-white/[0.14]" : ""
        }`}
      >
        <span className="hidden font-sans text-[11px] font-medium tabular-nums text-ink/80 sm:inline">
          100%
        </span>
        <BatteryFull className="size-4 text-ink/90" strokeWidth={1.9} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Battery status"
          className="animate-mac-open absolute top-8 right-2 z-50 w-[min(264px,calc(100vw-16px))] origin-top-right rounded-[18px] border border-white/[0.18] bg-[#0b120e]/92 p-3 font-sans text-ink shadow-[0_24px_60px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 motion-reduce:animate-none sm:right-0 sm:w-[264px]"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
              Battery
            </span>
            <span className="font-mono text-[12px] font-semibold text-green-bright tabular-nums">
              100%
            </span>
          </div>

          <div className="mt-2 px-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]" aria-hidden="true">
              <div className="h-full w-full rounded-full bg-green shadow-[0_0_10px_rgba(139,255,0,0.45)]" />
            </div>
          </div>

          <div className="mt-2.5 space-y-1 px-1 text-[11.5px]">
            <div className="flex items-center justify-between">
              <span className="text-ink-dim">Power Source</span>
              <span className="font-medium text-ink">Grace</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-dim">Condition</span>
              <span className="text-green-bright/90">Sufficient</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-dim">Renewal</span>
              <span className="text-ink-muted">Every morning</span>
            </div>
          </div>

          <div className="mt-2.5 border-t border-white/[0.08] px-1 pt-2 text-[10.5px] leading-snug italic text-ink-dim">
            “My grace is sufficient for you, for my power is made perfect in weakness.” — 2 Cor 12:9
          </div>
          <div className="mt-1 px-1 text-[10px] text-ink-dim/70">
            Lamentations 3:22–23
          </div>
        </div>
      )}
    </div>
  );
}
