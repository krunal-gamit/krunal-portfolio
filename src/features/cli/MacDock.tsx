import { useRef, useState } from "react";
import {
  Briefcase,
  Code2,
  FolderOpen,
  Gamepad2,
  Gift,
  LayoutGrid,
  Mail,
  Music2,
  Terminal as TerminalIcon,
  User
} from "lucide-react";
import type { DesktopWindowState } from "./MacDesktop";
import type { FinderFolderId } from "./finderData";
import { useApp } from "../../app/AppProvider";

interface MacDockProps {
  activeApp: "terminal" | "finder";
  windowState: DesktopWindowState;
  finderState: DesktopWindowState;
  isTerminalRunning: boolean;
  isFinderRunning: boolean;
  isGamesOpen: boolean;
  isGamesRunning: boolean;
  isGamesInDock: boolean;
  isMusicOpen: boolean;
  isMusicRunning: boolean;
  isMusicInDock: boolean;
  isMusicPlaying: boolean;
  isStillnessOpen: boolean;
  isTerminalInDock: boolean;
  isFinderInDock: boolean;
  dockBouncing: boolean;
  finderDockBouncing: boolean;
  onRestoreTerminal: () => void;
  onOpenFinder: (folder?: FinderFolderId, selectedId?: string | null) => void;
  onOpenGui: () => void;
  onOpenGames: () => void;
  onOpenMusic: () => void;
  onOpenStillness: () => void;
  onRunInTerminal: (cmd: string) => void;
}

interface DockItemConfig {
  id: string;
  label: string;
  ariaLabel: string;
  className: string;
  icon: React.ReactNode;
  onClick: () => void;
  running?: boolean;
  focused?: boolean;
  bouncing?: boolean;
  mobileVisible?: boolean;
}

const MAGNIFY_RADIUS = 115;
const MAX_EXTRA_SCALE = 0.4;
const BASE_SIZE_DESKTOP = 52;

function getMagnifyFactor(cursorX: number | null, index: number, rects: Array<{ center: number }>): number {
  if (cursorX === null || !rects[index]) return 0;
  const dist = Math.abs(cursorX - rects[index].center);
  if (dist >= MAGNIFY_RADIUS) return 0;
  const norm = dist / MAGNIFY_RADIUS;
  // Smooth cosine bell falloff matching macOS Dock feel
  return (Math.cos(norm * Math.PI) + 1) / 2;
}

export function MacDock({
  activeApp,
  windowState,
  finderState,
  isTerminalRunning,
  isFinderRunning,
  isGamesOpen,
  isGamesRunning,
  isGamesInDock,
  isMusicOpen,
  isMusicRunning,
  isMusicInDock,
  isMusicPlaying,
  isStillnessOpen,
  isTerminalInDock,
  isFinderInDock,
  dockBouncing,
  finderDockBouncing,
  onRestoreTerminal,
  onOpenFinder,
  onOpenGui,
  onOpenGames,
  onOpenMusic,
  onOpenStillness,
  onRunInTerminal
}: MacDockProps) {
  const { reducedMotion } = useApp();
  const dockRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [centers, setCenters] = useState<Array<{ id: string; center: number }>>([]);
  const [cursorX, setCursorX] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const canMagnify = () =>
    !reducedMotion &&
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches;

  const measureCenters = () => {
    const measured: Array<{ id: string; center: number }> = [];
    itemRefs.current.forEach((el, id) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0) return;
      measured.push({ id, center: rect.left + rect.width / 2 });
    });
    setCenters(measured);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!canMagnify()) return;
    if (centers.length === 0) measureCenters();
    setCursorX(e.clientX);
  };

  const handlePointerEnter = () => {
    if (!canMagnify()) return;
    measureCenters();
  };

  const handlePointerLeave = () => {
    setCursorX(null);
    setHoveredId(null);
    setCenters([]);
  };

  const isAnyOverlayOpen = isGamesOpen || isStillnessOpen;

  const primaryApps: DockItemConfig[] = [
    {
      id: "finder",
      label: finderState === "minimized" ? "Restore Finder" : "Finder",
      ariaLabel: finderState === "minimized" ? "Restore Finder" : "Open Finder",
      className:
        "border-[#5ec3ff]/40 bg-gradient-to-b from-[#2f7d69]/95 to-[#164246]/95 text-[#e6fff4] hover:border-green-bright/70",
      icon: <FolderOpen className="size-4.5 sm:size-5.5 md:size-6.5 lg:size-6" strokeWidth={1.85} aria-hidden="true" />,
      onClick: () => onOpenFinder(),
      running: isFinderRunning,
      focused: !isAnyOverlayOpen && isFinderRunning && finderState !== "minimized" && activeApp === "finder",
      bouncing: finderDockBouncing,
      mobileVisible: true
    },
    {
      id: "terminal",
      label: windowState === "minimized" ? "Restore Terminal" : "Terminal",
      ariaLabel: windowState === "minimized" ? "Restore iKG OS terminal" : "Open iKG OS terminal",
      className:
        "border-green/45 bg-gradient-to-b from-[#0b150e]/95 to-[#050a07]/98 text-green hover:border-green",
      icon: <TerminalIcon className="size-4.5 sm:size-5.5 md:size-6.5 lg:size-6" strokeWidth={1.9} aria-hidden="true" />,
      onClick: onRestoreTerminal,
      running: isTerminalRunning,
      focused: !isAnyOverlayOpen && isTerminalRunning && windowState !== "minimized" && activeApp === "terminal",
      bouncing: dockBouncing,
      mobileVisible: true
    },
    {
      id: "games",
      label: isGamesInDock ? "Restore Arcade" : "Arcade Games",
      ariaLabel: isGamesInDock ? "Restore minimized iKG OS Arcade" : "Open iKG OS Arcade Games",
      className:
        "border-warning/40 bg-gradient-to-br from-[#3d3014]/95 to-[#181208]/95 text-warning hover:border-warning/75",
      icon: <Gamepad2 className="size-4.5 sm:size-5.5 md:size-6.5 lg:size-6" strokeWidth={1.8} aria-hidden="true" />,
      onClick: onOpenGames,
      running: isGamesRunning,
      focused: isGamesOpen,
      mobileVisible: true
    },
    {
      id: "stillness",
      label: "Stillness",
      ariaLabel: "Open Stillness — a quiet gift",
      className:
        "border-green/40 bg-gradient-to-br from-[#21412b]/95 to-[#0d2017]/95 text-green-bright hover:border-green/75",
      icon: <Gift className="size-4.5 sm:size-5.5 md:size-6.5 lg:size-6" strokeWidth={1.8} aria-hidden="true" />,
      onClick: onOpenStillness,
      running: isStillnessOpen,
      focused: isStillnessOpen,
      mobileVisible: true
    },
    {
      id: "music",
      label: isMusicPlaying ? "Lo-Fi Hymns (Playing)" : isMusicInDock ? "Restore Music" : "Lo-Fi Hymns",
      ariaLabel: isMusicInDock ? "Restore Lo-Fi Music player" : "Open Lo-Fi Hymns music player",
      className:
        "border-green/35 bg-gradient-to-br from-[#17302a]/95 to-[#0b1818]/95 text-green-bright hover:border-green/70",
      icon: (
        <Music2
          className={`size-4.5 sm:size-5.5 md:size-6.5 lg:size-6 ${isMusicPlaying ? "animate-pulse" : ""}`}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ),
      onClick: onOpenMusic,
      running: isMusicRunning,
      focused: isMusicOpen,
      mobileVisible: true
    },
    {
      id: "gui",
      label: "Portfolio GUI",
      ariaLabel: "Open GUI Portfolio",
      className:
        "border-white/25 bg-gradient-to-br from-[#1d5438]/95 to-[#0e2a2c]/95 text-green-bright hover:border-green/60",
      icon: <LayoutGrid className="size-4.5 sm:size-5.5 md:size-6.5 lg:size-6" strokeWidth={1.8} aria-hidden="true" />,
      onClick: onOpenGui,
      mobileVisible: true
    }
  ];

  const quickActions: DockItemConfig[] = [
    {
      id: "whoami",
      label: "About",
      ariaLabel: "Run whoami in terminal",
      className:
        "border-white/18 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright",
      icon: <User className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />,
      onClick: () => onRunInTerminal("whoami")
    },
    {
      id: "experience",
      label: "Experience",
      ariaLabel: "Run experience in terminal",
      className:
        "border-white/18 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright",
      icon: <Briefcase className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />,
      onClick: () => onRunInTerminal("experience")
    },
    {
      id: "skills",
      label: "Skills",
      ariaLabel: "Run skills in terminal",
      className:
        "border-white/18 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright",
      icon: <Code2 className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />,
      onClick: () => onRunInTerminal("skills")
    },
    {
      id: "contact",
      label: "Contact",
      ariaLabel: "Run contact in terminal",
      className:
        "border-white/18 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright",
      icon: <Mail className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />,
      onClick: () => onRunInTerminal("contact")
    }
  ];

  const tooltipClass =
    "pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/[0.18] bg-[#0a110d]/94 px-2.5 py-1 font-sans text-[11px] font-medium text-ink shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-opacity duration-150 md:block";

  const renderDockItem = (item: DockItemConfig) => {
    const idx = centers.findIndex((c) => c.id === item.id);
    const factor = cursorX !== null && idx >= 0 ? getMagnifyFactor(cursorX, idx, centers) : 0;
    const scale = 1 + factor * MAX_EXTRA_SCALE;
    const extraWidth = Math.round(factor * BASE_SIZE_DESKTOP * 0.34);
    const liftY = Math.round(factor * 10);
    const isHovered = hoveredId === item.id;

    return (
      <div
        key={item.id}
        className={`relative flex shrink-0 items-end justify-center transition-[width,margin] duration-150 ease-out motion-reduce:transition-none ${
          item.mobileVisible ? "flex" : "hidden lg:flex"
        }`}
        style={
          cursorX !== null
            ? {
                marginLeft: `${Math.round(extraWidth * 0.35)}px`,
                marginRight: `${Math.round(extraWidth * 0.35)}px`
              }
            : undefined
        }
      >
        <button
          ref={(el) => {
            if (el) itemRefs.current.set(item.id, el);
            else itemRefs.current.delete(item.id);
          }}
          type="button"
          onClick={item.onClick}
          onMouseEnter={() => setHoveredId(item.id)}
          onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
          onFocus={() => setHoveredId(item.id)}
          onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
          aria-label={item.ariaLabel}
          style={
            cursorX !== null
              ? {
                  transform: `translate3d(0, -${liftY}px, 0) scale(${scale})`,
                  transformOrigin: "bottom center"
                }
              : undefined
          }
          className={`group relative flex size-10 cursor-pointer items-center justify-center rounded-[12px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(0,0,0,0.25),0_10px_22px_rgba(0,0,0,0.5)] transition-[transform,border-color,filter] duration-150 ease-out active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright sm:size-12 sm:rounded-[14px] md:size-14 md:rounded-[16px] lg:size-[52px] lg:rounded-[15px] ${
            item.className
          } ${item.bouncing ? "animate-dock-bounce motion-reduce:animate-none" : ""}`}
        >
          {/* Subtle glossy top inner sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1.5 top-0.5 h-1/3 rounded-t-[10px] bg-gradient-to-b from-white/[0.18] to-transparent"
          />

          <span className="relative z-10">{item.icon}</span>

          {/* Running / focused indicator dot */}
          {item.running && (
            <span
              aria-hidden="true"
              className={`absolute -bottom-1.5 h-1 rounded-full transition-all duration-200 ${
                item.focused
                  ? "w-2.5 bg-green-bright shadow-[0_0_8px_rgba(139,255,0,0.95)]"
                  : "w-1 bg-ink/55"
              }`}
            />
          )}
        </button>

        {/* Crisp unscaled macOS tooltip pill floating cleanly above the magnified icon */}
        <span
          style={{
            bottom: `${Math.round(BASE_SIZE_DESKTOP * scale + liftY + 14)}px`
          }}
          className={`${tooltipClass} ${isHovered ? "opacity-100" : "opacity-0"}`}
        >
          {item.label}
          <span
            aria-hidden="true"
            className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/[0.18] bg-[#0a110d]/94"
          />
        </span>
      </div>
    );
  };

  const hasMinimized = isTerminalInDock || isFinderInDock || isGamesInDock || isMusicInDock;

  return (
    <nav
      ref={dockRef}
      aria-label="Dock"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex max-w-[calc(100vw-20px)] items-end rounded-[24px] border border-white/[0.2] bg-gradient-to-b from-white/[0.12] via-white/[0.06] to-[#060c08]/45 px-2.5 py-2 shadow-[0_28px_70px_rgba(0,0,0,0.72),0_4px_16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl backdrop-saturate-[1.8] transition-[padding,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:rounded-[26px] sm:px-3.5 sm:py-2.5 md:px-4 md:py-2.5"
    >
      {/* Subtle glass shelf bottom highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-green/35 to-transparent"
      />

      {/* Primary Apps */}
      <div className="flex items-end gap-1.5 sm:gap-2.5 md:gap-3 lg:gap-2.5">
        {primaryApps.map(renderDockItem)}
      </div>

      {/* Separator between core apps and quick jumps */}
      <span
        aria-hidden="true"
        className="mx-2.5 hidden h-8 w-px shrink-0 self-center bg-gradient-to-b from-transparent via-white/25 to-transparent lg:block"
      />

      {/* Quick portfolio jumps */}
      <div className="hidden items-end gap-2 lg:flex lg:gap-2.5">
        {quickActions.map(renderDockItem)}
      </div>

      {/* Animated separator + minimized window thumbnails (shown on tablet/desktop; phones restore via running app icons) */}
      <span
        aria-hidden="true"
        className={`hidden h-8 shrink-0 self-center bg-gradient-to-b from-transparent via-white/25 to-transparent transition-[width,margin,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
          hasMinimized ? "ml-2 w-px opacity-100 sm:ml-3" : "ml-0 w-0 opacity-0"
        }`}
      />

      <div
        aria-hidden={!isTerminalInDock}
        className={`hidden shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
          isTerminalInDock
            ? "ml-2 w-[52px] scale-100 opacity-100 md:w-[60px] lg:ml-2.5 lg:w-16"
            : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={isTerminalInDock ? 0 : -1}
          onClick={onRestoreTerminal}
          onMouseEnter={() => setHoveredId("min-terminal")}
          onMouseLeave={() => setHoveredId((prev) => (prev === "min-terminal" ? null : prev))}
          aria-label="Restore minimized iKG OS window"
          className="group relative flex h-12 w-[52px] cursor-pointer flex-col overflow-visible rounded-[10px] border border-white/25 bg-[#070b08]/95 shadow-[0_10px_22px_rgba(0,0,0,0.58)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-green/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-[52px] md:w-[60px] lg:h-[52px] lg:w-16"
        >
          <span className={`${tooltipClass} ${hoveredId === "min-terminal" ? "opacity-100" : "opacity-0"}`}>
            iKG OS — -zsh
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/[0.18] bg-[#0a110d]/94"
            />
          </span>
          <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[9px] border-b border-white/10 bg-white/10 px-1">
            <span className="size-1 rounded-full bg-[#ff5f57]" />
            <span className="size-1 rounded-full bg-[#febc2e]" />
            <span className="size-1 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex flex-1 flex-col justify-center gap-0.5 px-1.5">
            <span className="h-1 w-9 rounded-full bg-green/80" />
            <span className="h-0.5 w-7 rounded-full bg-white/25" />
            <span className="h-0.5 w-5 rounded-full bg-green/45" />
          </span>
        </button>
      </div>

      <div
        aria-hidden={!isFinderInDock}
        className={`hidden shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
          isFinderInDock
            ? "ml-2 w-[52px] scale-100 opacity-100 md:w-[60px] lg:ml-2.5 lg:w-16"
            : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={isFinderInDock ? 0 : -1}
          onClick={() => onOpenFinder()}
          onMouseEnter={() => setHoveredId("min-finder")}
          onMouseLeave={() => setHoveredId((prev) => (prev === "min-finder" ? null : prev))}
          aria-label="Restore minimized Finder window"
          className="group relative flex h-12 w-[52px] cursor-pointer flex-col overflow-visible rounded-[10px] border border-white/25 bg-[#0a120d]/95 shadow-[0_10px_22px_rgba(0,0,0,0.58)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-green/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-[52px] md:w-[60px] lg:h-[52px] lg:w-16"
        >
          <span className={`${tooltipClass} ${hoveredId === "min-finder" ? "opacity-100" : "opacity-0"}`}>
            Finder — iKG OS
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/[0.18] bg-[#0a110d]/94"
            />
          </span>
          <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[9px] border-b border-white/10 bg-white/10 px-1">
            <span className="size-1 rounded-full bg-[#ff5f57]" />
            <span className="size-1 rounded-full bg-[#febc2e]" />
            <span className="size-1 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex flex-1 gap-1 p-1.5">
            <span className="h-full w-2.5 rounded-sm bg-white/15" />
            <span className="grid flex-1 grid-cols-2 gap-0.5">
              <span className="rounded-[2px] bg-green/40" />
              <span className="rounded-[2px] bg-white/20" />
              <span className="rounded-[2px] bg-white/20" />
              <span className="rounded-[2px] bg-green/25" />
            </span>
          </span>
        </button>
      </div>

      <div
        aria-hidden={!isGamesInDock}
        className={`hidden shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
          isGamesInDock
            ? "ml-2 w-[52px] scale-100 opacity-100 md:w-[60px] lg:ml-2.5 lg:w-16"
            : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={isGamesInDock ? 0 : -1}
          onClick={onOpenGames}
          onMouseEnter={() => setHoveredId("min-games")}
          onMouseLeave={() => setHoveredId((prev) => (prev === "min-games" ? null : prev))}
          aria-label="Restore minimized Arcade Games window"
          className="group relative flex h-12 w-[52px] cursor-pointer flex-col overflow-visible rounded-[10px] border border-warning/35 bg-[#120f08]/95 shadow-[0_10px_22px_rgba(0,0,0,0.58)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-warning/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-[52px] md:w-[60px] lg:h-[52px] lg:w-16"
        >
          <span className={`${tooltipClass} ${hoveredId === "min-games" ? "opacity-100" : "opacity-0"}`}>
            iKG OS Arcade
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/[0.18] bg-[#0a110d]/94"
            />
          </span>
          <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[9px] border-b border-white/10 bg-white/10 px-1">
            <span className="size-1 rounded-full bg-[#ff5f57]" />
            <span className="size-1 rounded-full bg-[#febc2e]" />
            <span className="size-1 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex flex-1 items-center justify-center">
            <Gamepad2 className="size-4 text-warning" strokeWidth={1.9} aria-hidden="true" />
          </span>
        </button>
      </div>

      <div
        aria-hidden={!isMusicInDock}
        className={`hidden shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
          isMusicInDock
            ? "ml-2 w-[52px] scale-100 opacity-100 md:w-[60px] lg:ml-2.5 lg:w-16"
            : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
        }`}
      >
        <button
          type="button"
          tabIndex={isMusicInDock ? 0 : -1}
          onClick={onOpenMusic}
          onMouseEnter={() => setHoveredId("min-music")}
          onMouseLeave={() => setHoveredId((prev) => (prev === "min-music" ? null : prev))}
          aria-label="Restore minimized Lo-Fi Music window"
          className="group relative flex h-12 w-[52px] cursor-pointer flex-col overflow-visible rounded-[10px] border border-green/35 bg-[#0b1514]/95 shadow-[0_10px_22px_rgba(0,0,0,0.58)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-green/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-[52px] md:w-[60px] lg:h-[52px] lg:w-16"
        >
          <span className={`${tooltipClass} ${hoveredId === "min-music" ? "opacity-100" : "opacity-0"}`}>
            Lo-Fi Hymns{isMusicPlaying ? " · Playing" : ""}
            <span
              aria-hidden="true"
              className="absolute top-full left-1/2 -mt-1 size-2 -translate-x-1/2 rotate-45 border-r border-b border-white/[0.18] bg-[#0a110d]/94"
            />
          </span>
          <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[9px] border-b border-white/10 bg-white/10 px-1">
            <span className="size-1 rounded-full bg-[#ff5f57]" />
            <span className="size-1 rounded-full bg-[#febc2e]" />
            <span className="size-1 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex flex-1 items-center justify-center gap-0.5">
            {isMusicPlaying ? (
              <>
                <span className="h-2 w-0.5 animate-pulse rounded-full bg-green" />
                <span className="h-3.5 w-0.5 animate-pulse rounded-full bg-green-bright [animation-delay:150ms]" />
                <span className="h-2.5 w-0.5 animate-pulse rounded-full bg-green [animation-delay:300ms]" />
              </>
            ) : (
              <Music2 className="size-4 text-green-bright" strokeWidth={1.9} aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </nav>
  );
}
