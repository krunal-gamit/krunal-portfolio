import { useEffect, useState } from "react";
import {
  FileText,
  FolderGit2,
  Gamepad2,
  Gift,
  LayoutGrid,
  Music2,
  Search,
  Terminal as TerminalIcon
} from "lucide-react";
import { WifiMenu } from "./WifiPopover";
import { BatteryMenu } from "./BatteryPopover";
import { AboutOsMenu } from "./AboutOsMenu";
import { CalendarMenu } from "./CalendarPopover";
import { ControlCenterMenu } from "./ControlCenterPopover";
import { MacDock } from "./MacDock";
import { DesktopMusicWidget } from "./music/DesktopMusicWidget";
import type { LofiPlayerController } from "./music/useLofiPlayer";
import type { Profile } from "../../types/portfolio";
import type { FinderFolderId } from "./finderData";
import { experience } from "../../data/experience";
import { skills } from "../../data/skills";
import { certifications } from "../../data/certifications";

export type DesktopWindowState = "normal" | "maximized" | "minimized" | "closed";

interface MacDesktopProps {
  profile: Profile;
  activeApp: "terminal" | "finder";
  windowState: DesktopWindowState;
  finderState: DesktopWindowState;
  isWindowVisible: boolean;
  isFinderVisible: boolean;
  isTerminalRunning: boolean;
  isFinderRunning: boolean;
  isGamesOpen: boolean;
  isGamesRunning: boolean;
  isGamesInDock: boolean;
  isMusicOpen: boolean;
  isMusicRunning: boolean;
  isMusicInDock: boolean;
  isMusicPlaying: boolean;
  musicTitle: string;
  musicPlayer: LofiPlayerController;
  isStillnessOpen: boolean;
  isTerminalInDock: boolean;
  isFinderInDock: boolean;
  dockBouncing: boolean;
  finderDockBouncing: boolean;
  onRestoreTerminal: () => void;
  onOpenFinder: (folder?: FinderFolderId, selectedId?: string | null) => void;
  onNewSession: () => void;
  onOpenGui: () => void;
  onRunInTerminal: (cmd: string) => void;
  onOpenSpotlight: () => void;
  onOpenStillness: () => void;
  onOpenGames: () => void;
  onOpenMusic: () => void;
  scanlinesEnabled: boolean;
  onToggleScanlines: () => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
  children?: React.ReactNode;
  finderNode?: React.ReactNode;
}

function formatMenuTimeOnly(date: Date, use24h: boolean): string {
  return date.toLocaleTimeString("en-US", {
    hour: use24h ? "2-digit" : "numeric",
    minute: "2-digit",
    ...(use24h ? { second: "2-digit" } : {}),
    hour12: !use24h
  });
}

function formatMenuClock(date: Date, use24h: boolean): string {
  const dayPart = date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
  return `${dayPart}  ${formatMenuTimeOnly(date, use24h)}`;
}

function formatWidgetTime(date: Date, use24h: boolean): string {
  return date.toLocaleTimeString("en-US", {
    hour: use24h ? "2-digit" : "numeric",
    minute: "2-digit",
    ...(use24h ? { second: "2-digit" } : {}),
    hour12: !use24h
  });
}

function formatWidgetDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function formatWidgetDateCompact(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

export function MacDesktop({
  profile,
  activeApp,
  windowState,
  finderState,
  isWindowVisible,
  isFinderVisible,
  isTerminalRunning,
  isFinderRunning,
  isGamesOpen,
  isGamesRunning,
  isGamesInDock,
  isMusicOpen,
  isMusicRunning,
  isMusicInDock,
  isMusicPlaying,
  musicTitle,
  musicPlayer,
  isStillnessOpen,
  isTerminalInDock,
  isFinderInDock,
  dockBouncing,
  finderDockBouncing,
  onRestoreTerminal,
  onOpenFinder,
  onNewSession,
  onOpenGui,
  onRunInTerminal,
  onOpenSpotlight,
  onOpenStillness,
  onOpenGames,
  onOpenMusic,
  scanlinesEnabled,
  onToggleScanlines,
  motionEnabled,
  onToggleMotion,
  children,
  finderNode
}: MacDesktopProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [use24h, setUse24h] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), use24h ? 1_000 : 15_000);
    return () => window.clearInterval(id);
  }, [use24h]);

  const toggle24h = () => {
    setNow(new Date());
    setUse24h((prev) => !prev);
  };

  const isAnyWindowVisible = isWindowVisible || isFinderVisible;
  const isDesktopFocused = !isAnyWindowVisible;
  const isMaximized =
    (activeApp === "terminal" && isWindowVisible && windowState === "maximized") ||
    (activeApp === "finder" && isFinderVisible && finderState === "maximized");
  const totalSkills = skills.reduce((sum, group) => sum + group.items.length, 0);

  const desktopIconClass =
    "group flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl px-1 py-1 text-center transition-colors duration-150 hover:bg-white/[0.1] focus-visible:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-green-bright/80 sm:gap-1.5 sm:rounded-2xl sm:py-2 lg:w-[82px] lg:gap-1 lg:rounded-xl lg:px-1.5 lg:py-1.5";
  const tileScale = "sm:size-14 sm:rounded-[15px] lg:size-11 lg:rounded-[12px]";
  const labelScale = "font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)] sm:text-[12px] lg:text-[11px]";

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#040806]">
      {/* Latest macOS-inspired dark Liquid Glass / aurora wallpaper */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(68% 60% at 15% 12%, rgba(56, 130, 82, 0.42) 0%, transparent 62%), radial-gradient(62% 58% at 88% 18%, rgba(28, 92, 108, 0.36) 0%, transparent 64%), radial-gradient(75% 65% at 72% 88%, rgba(71, 122, 53, 0.34) 0%, transparent 66%), radial-gradient(50% 50% at 24% 85%, rgba(139, 255, 0, 0.14) 0%, transparent 65%), linear-gradient(155deg, #07130d 0%, #04090a 48%, #071009 100%)"
          }}
        />
        <div
          className="absolute -top-[18%] -left-[10%] h-[78vh] w-[72vw] -rotate-12 rounded-[50%] border border-white/[0.06] opacity-55 blur-[2px]"
          style={{
            background:
              "linear-gradient(135deg, rgba(178,255,89,0.14) 0%, rgba(24,96,74,0.18) 45%, rgba(8,24,26,0.02) 100%)"
          }}
        />
        <div
          className="absolute -right-[14%] -bottom-[24%] h-[82vh] w-[76vw] rotate-12 rounded-[50%] border border-white/[0.06] opacity-60 blur-[1px]"
          style={{
            background:
              "linear-gradient(315deg, rgba(139,255,0,0.12) 0%, rgba(18,88,104,0.24) 48%, rgba(5,12,9,0.02) 100%)"
          }}
        />
        <div
          className="absolute top-[28%] left-[30%] h-[46vh] w-[46vh] rounded-full opacity-30 blur-3xl"
          style={{
            background: "radial-gradient(circle, rgba(139,255,0,0.24) 0%, transparent 70%)"
          }}
        />
      </div>

      {/* Persistent translucent macOS top Menu Bar */}
      <div
        className={`relative z-40 h-7 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-black/28 px-2 font-sans text-[12px] text-ink/90 backdrop-blur-2xl backdrop-saturate-150 select-none transition-all duration-200 motion-reduce:transition-none sm:px-3 ${
          isMaximized
            ? "hidden"
            : isDesktopFocused
              ? "flex"
              : "hidden md:flex"
        }`}
      >
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <AboutOsMenu
            profile={profile}
            onOpenTerminal={onRestoreTerminal}
            onOpenFinder={() => onOpenFinder()}
            onOpenGui={onOpenGui}
            onOpenStillness={onOpenStillness}
          />
          <button
            type="button"
            onClick={() => (isDesktopFocused || activeApp === "finder" ? onOpenFinder() : onRestoreTerminal())}
            className="h-6 cursor-pointer truncate rounded px-1.5 font-semibold text-ink transition-colors hover:bg-white/[0.12] sm:px-2"
          >
            {isDesktopFocused ? "Finder" : activeApp === "finder" ? "Finder" : "Terminal"}
          </button>
          {!isDesktopFocused && activeApp !== "finder" && (
            <button
              type="button"
              onClick={() => onOpenFinder()}
              className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink sm:inline-flex sm:items-center"
            >
              Finder
            </button>
          )}
          <button
            type="button"
            onClick={onNewSession}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink md:inline-flex md:items-center"
          >
            New Session
          </button>
          <button
            type="button"
            onClick={onOpenGui}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink md:inline-flex md:items-center"
          >
            GUI View
          </button>
          <button
            type="button"
            onClick={() => onRunInTerminal("help")}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink md:inline-flex md:items-center"
          >
            Help
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 text-ink/85 sm:gap-1">
          {isMusicPlaying && !isMusicOpen && (
            <button
              type="button"
              onClick={onOpenMusic}
              title={`Now playing: ${musicTitle}`}
              aria-label={`Restore music player — now playing ${musicTitle}`}
              className="hidden h-6 cursor-pointer items-center gap-1 rounded px-1.5 font-mono text-[10.5px] text-green-bright transition-colors hover:bg-white/[0.12] sm:inline-flex"
            >
              <Music2 className="size-3 animate-pulse" strokeWidth={2.2} aria-hidden="true" />
              <span className="hidden max-w-[92px] truncate lg:inline">{musicTitle}</span>
            </button>
          )}
          <BatteryMenu />
          <WifiMenu />
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="Open Spotlight Search (Cmd+K or Ctrl+K)"
            title="Spotlight Search (⌘K / Ctrl+K)"
            className="inline-flex h-6 cursor-pointer items-center justify-center rounded px-1 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:px-1.5"
          >
            <Search className="size-3.5 text-ink/90" strokeWidth={2} aria-hidden="true" />
          </button>
          <ControlCenterMenu
            profile={profile}
            scanlinesEnabled={scanlinesEnabled}
            onToggleScanlines={onToggleScanlines}
            motionEnabled={motionEnabled}
            onToggleMotion={onToggleMotion}
            onOpenSpotlight={onOpenSpotlight}
            onOpenTerminal={onRestoreTerminal}
            onOpenFinder={() => onOpenFinder()}
            onOpenGui={onOpenGui}
            onOpenStillness={onOpenStillness}
          />
          <CalendarMenu
            now={now}
            use24h={use24h}
            onToggle24h={toggle24h}
            label={formatMenuClock(now, use24h)}
            compactLabel={formatMenuTimeOnly(now, use24h)}
          />
        </div>
      </div>

      {/* Persistent desktop workspace (always mounted underneath so Terminal animates right OVER it) */}
      <div
        className={`no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-3 pt-2.5 pb-[76px] transition-[opacity,transform,filter] duration-300 motion-reduce:transition-none sm:px-5 sm:pt-5 sm:pb-[92px] md:px-6 md:pb-[102px] lg:overflow-hidden lg:pt-5 lg:pr-2.5 lg:pb-24 lg:pl-7 ${
          isMaximized
            ? "pointer-events-none opacity-0"
            : isDesktopFocused
              ? "opacity-100 scale-100"
              : "opacity-55 scale-[0.992]"
        }`}
        aria-hidden={isMaximized || undefined}
      >
        <div className="mx-auto flex w-full max-w-[880px] flex-1 flex-col gap-3.5 sm:justify-center sm:gap-9 md:gap-11 lg:mx-0 lg:min-h-0 lg:max-w-none lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          {/* Widgets: compact 2+1 on phones, 3-in-a-row on tablets/iPad, classic left stack on desktop */}
          <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3 sm:items-stretch sm:gap-3 md:gap-3.5 lg:flex lg:w-[308px] lg:shrink-0 lg:flex-col lg:gap-3.5 xl:w-[340px]">
            <div className="grid grid-cols-2 items-stretch gap-2.5 sm:contents lg:flex lg:flex-col lg:gap-3.5">
              <button
                type="button"
                onClick={toggle24h}
                className="flex w-full cursor-pointer flex-col justify-between rounded-[18px] border border-white/[0.16] bg-white/[0.06] px-3 py-2.5 text-left shadow-[0_18px_44px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:bg-white/[0.08] sm:rounded-[20px] sm:px-3.5 sm:py-3.5 md:px-4 md:py-4 lg:rounded-[22px] lg:px-5 lg:py-3.5"
              >
                <div className="truncate font-sans text-[9.5px] font-semibold tracking-[0.1em] text-green uppercase md:text-[10.5px] lg:text-[11px] lg:tracking-[0.12em]">
                  <span className="lg:hidden">{formatWidgetDateCompact(now)}</span>
                  <span className="hidden lg:inline">{formatWidgetDate(now)}</span>
                </div>
                <div className="mt-1 font-sans text-[23px] leading-none font-semibold tracking-[-0.03em] whitespace-nowrap text-ink tabular-nums sm:text-[26px] md:text-[32px] lg:text-[40px] xl:text-[46px]">
                  {formatWidgetTime(now, use24h)}
                </div>
                <div className="mt-2 flex items-center gap-1.5 font-mono text-[9.5px] text-ink-muted sm:mt-3 md:text-[10px] lg:mt-2 lg:gap-2 lg:text-[11px]">
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-green shadow-[0_0_8px_rgba(139,255,0,0.9)]"
                    aria-hidden="true"
                  />
                  <span className="truncate md:hidden">
                    {windowState === "minimized"
                      ? "In Dock"
                      : isTerminalRunning
                        ? "Active"
                        : "Ready"}
                  </span>
                  <span className="hidden truncate md:inline">
                    {windowState === "minimized"
                      ? "iKG OS minimized in Dock"
                      : isTerminalRunning
                        ? "iKG OS session active"
                        : "Desktop ready · no terminal"}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onRunInTerminal("whoami")}
                className="flex w-full cursor-pointer flex-col justify-between rounded-[18px] border border-white/[0.16] bg-white/[0.06] px-3 py-2.5 text-left shadow-[0_18px_44px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:bg-white/[0.09] sm:rounded-[20px] sm:px-3.5 sm:py-3.5 md:px-4 md:py-4 lg:rounded-[22px] lg:px-5 lg:py-3.5"
              >
                <div className="flex items-center justify-between gap-1.5 md:gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-display text-[13px] font-semibold text-ink md:text-[14px] lg:text-[15px]">
                      {profile.name}
                    </div>
                    <div className="truncate font-sans text-[10px] text-ink-muted md:text-[11px] lg:text-[12px]">
                      {profile.role}
                    </div>
                  </div>
                  <div className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg border border-green/35 bg-[#070b08]/80 px-1.5 font-pixel text-[14px] text-green md:h-8 md:min-w-8 md:rounded-xl md:text-[16px] lg:h-10 lg:min-w-10 lg:px-2 lg:text-[19px]">
                    iKG
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 border-t border-white/[0.1] pt-2 font-mono text-[9px] sm:mt-3 sm:pt-2.5 md:gap-2 md:text-[10px] lg:mt-3 lg:text-[11px]">
                  <div>
                    <div className="text-[12.5px] font-semibold text-green-bright tabular-nums md:text-[14px] lg:text-[15px]">
                      {experience.length}
                    </div>
                    <div className="text-ink-dim">Roles</div>
                  </div>
                  <div>
                    <div className="text-[12.5px] font-semibold text-green-bright tabular-nums md:text-[14px] lg:text-[15px]">
                      {totalSkills}
                    </div>
                    <div className="text-ink-dim">Skills</div>
                  </div>
                  <div>
                    <div className="text-[12.5px] font-semibold text-green-bright tabular-nums md:text-[14px] lg:text-[15px]">
                      {certifications.length}
                    </div>
                    <div className="text-ink-dim">Certs</div>
                  </div>
                </div>
              </button>
            </div>

            <div className="sm:flex lg:block">
              <DesktopMusicWidget player={musicPlayer} onOpenFull={onOpenMusic} />
            </div>
          </div>

          {/* App Icons: 4-col phone, symmetric 5x2 iPad Springboard on tablets, 2-col right rail on desktop */}
          <div className="grid w-full grid-cols-4 gap-x-1 gap-y-2 self-start sm:grid-cols-5 sm:gap-x-3 sm:gap-y-5 md:gap-x-5 md:gap-y-6 lg:ml-auto lg:w-auto lg:grid-cols-2 lg:gap-1.5 lg:justify-items-end">
            <button type="button" onClick={onRestoreTerminal} className={desktopIconClass}>
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-green/45 bg-[#070d09]/90 text-green shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                <TerminalIcon className="size-6 sm:size-7 lg:size-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                iKG OS
              </span>
            </button>

            <button type="button" onClick={onOpenGui} className={desktopIconClass}>
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-gradient-to-br from-[#1b4a33]/90 to-[#0d2224]/90 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                <LayoutGrid className="size-6 sm:size-7 lg:size-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                Portfolio.app
              </span>
            </button>

            <button type="button" onClick={() => onOpenFinder("profile", "about-md")} className={desktopIconClass}>
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-white/18 bg-white/[0.1] text-ink shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                <FileText className="size-6 text-ink/90 sm:size-7 lg:size-6" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                About.txt
              </span>
            </button>

            <button type="button" onClick={() => onOpenFinder("projects", null)} className={desktopIconClass}>
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-[#5aa8ff]/35 bg-gradient-to-b from-[#3d7c66]/85 to-[#1e463a]/90 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.24)] transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                <FolderGit2 className="size-6 sm:size-7 lg:size-6" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                Projects
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenStillness}
              title="Stillness — a quiet gift to pause, reflect, and meet Jesus"
              className={desktopIconClass}
            >
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-green/40 bg-gradient-to-br from-[#1f3b26]/92 to-[#0e2017]/94 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105 group-hover:border-green/70 ${tileScale}`}>
                <Gift className="size-5.5 sm:size-6.5 lg:size-5.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                Stillness
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenGames}
              title="Open iKG OS Arcade"
              className={desktopIconClass}
            >
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-warning/35 bg-gradient-to-br from-[#352b14]/92 to-[#17120a]/94 text-warning shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105 group-hover:border-warning/70 ${tileScale}`}>
                <Gamepad2 className="size-5.5 sm:size-6.5 lg:size-5.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                Games
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenMusic}
              title="Lo-Fi Hymns — quiet Christian lo-fi player"
              className={desktopIconClass}
            >
              <span className={`flex size-11 items-center justify-center rounded-[12px] border border-green/35 bg-gradient-to-br from-[#17302a]/92 to-[#0b1818]/94 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105 group-hover:border-green/65 ${tileScale}`}>
                <Music2 className="size-5.5 sm:size-6.5 lg:size-5.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className={labelScale}>
                Lo-Fi
              </span>
            </button>

            {profile.linkedinUrl ? (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopIconClass}
              >
                <span className={`flex size-11 items-center justify-center rounded-[12px] border border-[#3898ff]/35 bg-gradient-to-br from-[#0a66c2]/90 to-[#084587]/95 text-white shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.24)] transition-transform duration-150 group-hover:scale-105 group-hover:border-[#5aa8ff]/70 ${tileScale}`}>
                  <svg className="size-5.5 sm:size-6.5 lg:size-5.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75ZM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68Zm1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                  </svg>
                </span>
                <span className={labelScale}>
                  LinkedIn
                </span>
              </a>
            ) : null}

            {profile.githubUrl ? (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopIconClass}
              >
                <span className={`flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-[#0d1117]/95 text-ink shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-150 group-hover:scale-105 group-hover:border-green/50 group-hover:text-green-bright ${tileScale}`}>
                  <svg className="size-6 sm:size-7 lg:size-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                  </svg>
                </span>
                <span className={labelScale}>
                  GitHub
                </span>
              </a>
            ) : null}

            {profile.instagramUrl ? (
              <a
                href={profile.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopIconClass}
              >
                <span className={`flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-gradient-to-br from-[#833ab4]/85 via-[#fd1d1d]/80 to-[#fcb045]/85 text-white shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                  <svg className="size-5.5 sm:size-6.5 lg:size-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </span>
                <span className={labelScale}>
                  Instagram
                </span>
              </a>
            ) : null}

            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopIconClass}
              >
                <span className={`flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-white/[0.1] text-green shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl transition-transform duration-150 group-hover:scale-105 ${tileScale}`}>
                  <FileText className="size-6 sm:size-7 lg:size-6" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className={labelScale}>
                  Resume.pdf
                </span>
              </a>
            ) : null}
          </div>
        </div>
        <span
          title="Soli Deo Gloria"
          aria-label="Soli Deo Gloria"
          className="pointer-events-auto hidden self-end font-mono text-[10px] tracking-[0.26em] text-ink-dim/40 select-none transition-colors hover:text-green-bright/70 lg:absolute lg:right-6 lg:bottom-5 lg:block"
        >
          S.D.G.
        </span>
      </div>

      {/* Overlay slots: Terminal & Finder float RIGHT OVER the live macOS desktop */}
      {isWindowVisible && (
        <div
          className={`pointer-events-none fixed inset-0 flex items-center justify-center ${
            activeApp === "terminal" ? "z-30" : "z-20"
          } ${isMaximized && windowState === "maximized" ? "p-0" : "md:pt-9 md:pb-[88px] md:px-6 desktop:px-8"}`}
        >
          <div className="pointer-events-none flex w-full justify-center">{children}</div>
        </div>
      )}

      {isFinderVisible && (
        <div
          className={`pointer-events-none fixed inset-0 flex items-center justify-center ${
            activeApp === "finder" ? "z-30" : "z-20"
          } ${isMaximized && finderState === "maximized" ? "p-0" : "md:pt-9 md:pb-[88px] md:px-6 desktop:px-8"}`}
        >
          <div className="pointer-events-none flex w-full justify-center">{finderNode}</div>
        </div>
      )}

      {/* Persistent floating Liquid Glass Dock with macOS magnification */}
      {!isMaximized && (
        <div
          className={`fixed bottom-3 left-1/2 z-40 -translate-x-1/2 ${
            isDesktopFocused ? "flex" : "hidden md:flex"
          }`}
        >
          <MacDock
            activeApp={activeApp}
            windowState={windowState}
            finderState={finderState}
            isTerminalRunning={isTerminalRunning}
            isFinderRunning={isFinderRunning}
            isGamesOpen={isGamesOpen}
            isGamesRunning={isGamesRunning}
            isGamesInDock={isGamesInDock}
            isMusicOpen={isMusicOpen}
            isMusicRunning={isMusicRunning}
            isMusicInDock={isMusicInDock}
            isMusicPlaying={isMusicPlaying}
            isStillnessOpen={isStillnessOpen}
            isTerminalInDock={isTerminalInDock}
            isFinderInDock={isFinderInDock}
            dockBouncing={dockBouncing}
            finderDockBouncing={finderDockBouncing}
            onRestoreTerminal={onRestoreTerminal}
            onOpenFinder={onOpenFinder}
            onOpenGui={onOpenGui}
            onOpenGames={onOpenGames}
            onOpenMusic={onOpenMusic}
            onOpenStillness={onOpenStillness}
            onRunInTerminal={onRunInTerminal}
          />
        </div>
      )}
    </div>
  );
}
