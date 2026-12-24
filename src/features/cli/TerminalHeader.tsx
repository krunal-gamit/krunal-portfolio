import { Folder, FolderOpen, LayoutGrid, Minus, Maximize2, Minimize2, X } from "lucide-react";
import type { AppMode } from "../../types/portfolio";

interface TerminalHeaderProps {
  mode: AppMode;
  cols: number;
  rows: number;
  isMaximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onOpenFinder: () => void;
  onToggleMode: (m: AppMode) => void;
  dragHandleProps?: { onPointerDown: (e: React.PointerEvent<HTMLElement>) => void };
}

export function TerminalHeader({
  mode,
  cols,
  rows,
  isMaximized,
  onClose,
  onMinimize,
  onToggleMaximize,
  onOpenFinder,
  onToggleMode,
  dragHandleProps
}: TerminalHeaderProps) {
  return (
    <header
      {...dragHandleProps}
      className={`relative flex h-12 shrink-0 items-center justify-between border-b border-white/[0.08] bg-gradient-to-b from-white/[0.07] to-white/[0.02] px-3.5 select-none md:h-11 md:px-4 ${
        !isMaximized && dragHandleProps ? "md:cursor-grab md:active:cursor-grabbing" : ""
      }`}
      onDoubleClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        onToggleMaximize();
      }}
    >
      {/* Left: Working macOS traffic-light window controls */}
      <div className="group relative z-10 flex items-center gap-1" role="group" aria-label="Window controls">
        <button
          type="button"
          onClick={onClose}
          title="Close terminal window"
          aria-label="Close terminal window"
          className="flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
        >
          <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
            <X className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={onMinimize}
          title="Minimize to dock"
          aria-label="Minimize terminal window"
          className="flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
        >
          <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
            <Minus className="traffic-light-glyph size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleMaximize}
          title={isMaximized ? "Restore window size" : "Maximize window"}
          aria-label={isMaximized ? "Restore terminal window size" : "Maximize terminal window"}
          aria-pressed={isMaximized}
          className="hidden size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright md:flex"
        >
          <span className="flex size-3 items-center justify-center rounded-full border border-[#1aab29]/80 bg-gradient-to-b from-[#3ad951] to-[#28c840] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-100 active:scale-90">
            {isMaximized ? (
              <Minimize2 className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
            ) : (
              <Maximize2 className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100" strokeWidth={3} aria-hidden="true" />
            )}
          </span>
        </button>
      </div>

      {/* Center: Authentic macOS Terminal window title */}
      <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center gap-1.5 px-28 font-sans text-[12.5px] font-medium tracking-[0.01em] text-ink/80">
        <Folder className="hidden size-3.5 shrink-0 fill-green/25 text-green/80 xs:block" strokeWidth={1.75} aria-hidden="true" />
        <span className="truncate">
          iKG OS <span className="hidden text-ink-dim md:inline">— -zsh — {cols}×{rows}</span>
        </span>
      </div>

      {/* Right: Mobile Finder trigger + Liquid Glass mode switch pill */}
      <div className="relative z-10 flex items-center gap-1.5">
        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-ink/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md transition-all duration-150 hover:border-green/45 hover:bg-green/12 hover:text-green-bright md:hidden"
          onClick={onOpenFinder}
          aria-label="Open Finder"
          title="Open Finder"
        >
          <FolderOpen className="size-4 text-green/90" strokeWidth={1.9} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 font-sans text-xs font-medium text-ink/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md transition-all duration-150 hover:border-green/45 hover:bg-green/12 hover:text-green-bright md:min-h-7 md:px-2.5 md:text-[11.5px]"
          onClick={() => onToggleMode(mode === "cli" ? "gui" : "cli")}
          aria-label={mode === "cli" ? "Switch to graphical portfolio" : "Switch to iKG OS"}
        >
          <LayoutGrid className="size-3.5 text-green/90" strokeWidth={1.9} aria-hidden="true" />
          <span>{mode === "cli" ? "GUI" : "OS"}</span>
        </button>
      </div>
    </header>
  );
}
