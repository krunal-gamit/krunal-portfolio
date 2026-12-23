import { useEffect, useState } from "react";
import {
  Briefcase,
  Code2,
  FileText,
  FolderOpen,
  FolderGit2,
  HelpCircle,
  LayoutGrid,
  Mail,
  Search,
  Terminal as TerminalIcon,
  User
} from "lucide-react";
import { WifiMenu } from "./WifiPopover";
import { CalendarMenu } from "./CalendarPopover";
import { ControlCenterMenu } from "./ControlCenterPopover";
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
  scanlinesEnabled: boolean;
  onToggleScanlines: () => void;
  motionEnabled: boolean;
  onToggleMotion: () => void;
  children?: React.ReactNode;
  finderNode?: React.ReactNode;
}

function formatMenuClock(date: Date, use24h: boolean): string {
  const dayPart = date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: use24h ? "2-digit" : "numeric",
    minute: "2-digit",
    ...(use24h ? { second: "2-digit" } : {}),
    hour12: !use24h
  });
  return `${dayPart}  ${timePart}`;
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

export function MacDesktop({
  profile,
  activeApp,
  windowState,
  finderState,
  isWindowVisible,
  isFinderVisible,
  isTerminalRunning,
  isFinderRunning,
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

  const dockIconClass =
    "group relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[13px] border shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_8px_18px_rgba(0,0,0,0.45)] transition-all duration-150 ease-out hover:-translate-y-2 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:size-12 md:rounded-[14px]";

  const dockTooltipClass =
    "pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/15 bg-[#0b110d]/90 px-2 py-0.5 font-sans text-[11px] font-medium text-ink opacity-0 shadow-lg backdrop-blur-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100";

  const desktopIconClass =
    "group flex w-[82px] cursor-pointer flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 text-center transition-colors duration-150 hover:bg-white/[0.1] focus-visible:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-green-bright/80";

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#040806]">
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
        className={`relative z-40 h-7 shrink-0 items-center justify-between border-b border-white/[0.08] bg-black/28 px-3 font-sans text-[12px] text-ink/90 backdrop-blur-2xl backdrop-saturate-150 select-none transition-all duration-200 motion-reduce:transition-none ${
          isMaximized
            ? "hidden"
            : isDesktopFocused
              ? "flex"
              : "hidden md:flex"
        }`}
      >
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={onRestoreTerminal}
            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded px-2 font-pixel text-[17px] leading-none text-green transition-colors hover:bg-white/[0.12]"
            title="Open krunal_os Terminal"
            aria-label="Open krunal_os Terminal"
          >
            KG
          </button>
          <button
            type="button"
            onClick={() => (isDesktopFocused || activeApp === "finder" ? onOpenFinder() : onRestoreTerminal())}
            className="h-6 cursor-pointer rounded px-2 font-semibold text-ink transition-colors hover:bg-white/[0.12]"
          >
            {isDesktopFocused ? "Finder" : activeApp === "finder" ? "Finder" : "Terminal"}
          </button>
          <button
            type="button"
            onClick={() => onOpenFinder()}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink sm:inline-flex sm:items-center"
          >
            Finder
          </button>
          <button
            type="button"
            onClick={onNewSession}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink sm:inline-flex sm:items-center"
          >
            New Session
          </button>
          <button
            type="button"
            onClick={onOpenGui}
            className="hidden h-6 cursor-pointer rounded px-2 text-ink/80 transition-colors hover:bg-white/[0.12] hover:text-ink sm:inline-flex sm:items-center"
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

        <div className="flex shrink-0 items-center gap-1 text-ink/85">
          <WifiMenu />
          <button
            type="button"
            onClick={onOpenSpotlight}
            aria-label="Open Spotlight Search (Cmd+K or Ctrl+K)"
            title="Spotlight Search (⌘K / Ctrl+K)"
            className="inline-flex h-6 cursor-pointer items-center justify-center rounded px-1.5 transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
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
          />
          <CalendarMenu
            now={now}
            use24h={use24h}
            onToggle24h={toggle24h}
            label={formatMenuClock(now, use24h)}
          />
        </div>
      </div>

      {/* Persistent desktop workspace (always mounted underneath so Terminal animates right OVER it) */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between px-4 pt-5 pb-24 transition-[opacity,transform,filter] duration-300 motion-reduce:transition-none sm:px-6 md:pt-5 md:pr-2.5 md:pl-7 ${
          isMaximized
            ? "pointer-events-none opacity-0"
            : isDesktopFocused
              ? "opacity-100 scale-100"
              : "opacity-55 scale-[0.992]"
        }`}
        aria-hidden={isMaximized || undefined}
      >
        <div className="flex flex-1 flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* Top-left: Latest macOS Liquid Glass Desktop Widgets */}
          <div className="flex w-full max-w-[340px] flex-col gap-3.5">
            <button
              type="button"
              onClick={toggle24h}
              className="w-full cursor-pointer rounded-[22px] border border-white/[0.16] bg-white/[0.06] px-5 py-4 text-left shadow-[0_20px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:bg-white/[0.08]"
            >
              <div className="font-sans text-[11px] font-semibold tracking-[0.12em] text-green uppercase">
                {formatWidgetDate(now)}
              </div>
              <div className="mt-1 font-sans text-[42px] leading-none font-semibold tracking-[-0.03em] whitespace-nowrap text-ink tabular-nums sm:text-[46px]">
                {formatWidgetTime(now, use24h)}
              </div>
              <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                <span
                  className="size-1.5 rounded-full bg-green shadow-[0_0_8px_rgba(139,255,0,0.9)]"
                  aria-hidden="true"
                />
                <span>
                  {windowState === "minimized"
                    ? "krunal_os minimized in Dock"
                    : isTerminalRunning
                      ? "krunal_os session active"
                      : "Desktop ready · no active terminal"}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onRunInTerminal("whoami")}
              className="w-full cursor-pointer rounded-[22px] border border-white/[0.16] bg-white/[0.06] px-5 py-4 text-left shadow-[0_20px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:bg-white/[0.09]"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-[15px] font-semibold text-ink">
                    {profile.name}
                  </div>
                  <div className="font-sans text-[12px] text-ink-muted">
                    {profile.role}
                  </div>
                </div>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-green/35 bg-[#070b08]/80 font-pixel text-xl text-green">
                  KG
                </div>
              </div>
              <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/[0.1] pt-3 font-mono text-[11px]">
                <div>
                  <div className="text-[15px] font-semibold text-green-bright tabular-nums">
                    {experience.length}
                  </div>
                  <div className="text-ink-dim">Roles</div>
                </div>
                <div>
                  <div className="text-[15px] font-semibold text-green-bright tabular-nums">
                    {totalSkills}
                  </div>
                  <div className="text-ink-dim">Skills</div>
                </div>
                <div>
                  <div className="text-[15px] font-semibold text-green-bright tabular-nums">
                    {certifications.length}
                  </div>
                  <div className="text-ink-dim">Certs</div>
                </div>
              </div>
            </button>
          </div>

          {/* Right-side: Authentic macOS Desktop Shortcut Icons pinned to the right edge */}
          <div className="grid grid-cols-3 gap-2 self-start sm:grid-cols-4 md:ml-auto md:grid-cols-1 md:gap-1.5 md:justify-items-end">
            <button type="button" onClick={onRestoreTerminal} className={desktopIconClass}>
              <span className="flex size-11 items-center justify-center rounded-[12px] border border-green/45 bg-[#070d09]/90 text-green shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)] transition-transform duration-150 group-hover:scale-105">
                <TerminalIcon className="size-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                krunal_os
              </span>
            </button>

            <button type="button" onClick={onOpenGui} className={desktopIconClass}>
              <span className="flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-gradient-to-br from-[#1b4a33]/90 to-[#0d2224]/90 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105">
                <LayoutGrid className="size-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                Portfolio.app
              </span>
            </button>

            <button type="button" onClick={() => onOpenFinder("profile", "about-md")} className={desktopIconClass}>
              <span className="flex size-11 items-center justify-center rounded-[12px] border border-white/18 bg-white/[0.1] text-ink shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl transition-transform duration-150 group-hover:scale-105">
                <FileText className="size-6 text-ink/90" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                About.txt
              </span>
            </button>

            <button type="button" onClick={() => onOpenFinder("projects", null)} className={desktopIconClass}>
              <span className="flex size-11 items-center justify-center rounded-[12px] border border-[#5aa8ff]/35 bg-gradient-to-b from-[#3d7c66]/85 to-[#1e463a]/90 text-green-bright shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.24)] transition-transform duration-150 group-hover:scale-105">
                <FolderGit2 className="size-6" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                Projects
              </span>
            </button>

            {profile.githubUrl ? (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={desktopIconClass}
              >
                <span className="flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-[#0d1117]/95 text-ink shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-150 group-hover:scale-105 group-hover:border-green/50 group-hover:text-green-bright">
                  <svg className="size-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                  </svg>
                </span>
                <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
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
                <span className="flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-gradient-to-br from-[#833ab4]/85 via-[#fd1d1d]/80 to-[#fcb045]/85 text-white shadow-[0_10px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover:scale-105">
                  <svg className="size-5.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </span>
                <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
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
                <span className="flex size-11 items-center justify-center rounded-[12px] border border-white/20 bg-white/[0.1] text-green shadow-[0_10px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl transition-transform duration-150 group-hover:scale-105">
                  <FileText className="size-6" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="font-sans text-[11px] font-medium leading-tight text-ink [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                  Resume.pdf
                </span>
              </a>
            ) : null}
          </div>
        </div>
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

      {/* Persistent floating latest macOS Liquid Glass Dock */}
      {!isMaximized && (
        <nav
          aria-label="Dock"
          className={`fixed bottom-3 left-1/2 z-40 max-w-[calc(100vw-24px)] -translate-x-1/2 items-end rounded-[22px] border border-white/[0.18] bg-white/[0.08] px-3 py-2 shadow-[0_24px_60px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150 transition-[padding,transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-3.5 sm:py-2 ${
            isDesktopFocused ? "flex" : "hidden md:flex"
          }`}
        >
          <div className="flex items-end gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => onOpenFinder()}
            aria-label={finderState === "minimized" ? "Restore Finder" : "Open Finder"}
            className={`${dockIconClass} border-[#5ec3ff]/40 bg-gradient-to-b from-[#2f7d69]/95 to-[#164246]/95 text-[#e6fff4] hover:border-green-bright/65 ${
              finderDockBouncing ? "animate-dock-bounce motion-reduce:animate-none" : ""
            }`}
          >
            <span className={dockTooltipClass}>
              {finderState === "minimized" ? "Restore Finder" : "Finder"}
            </span>
            <FolderOpen className="size-5 md:size-6" strokeWidth={1.85} aria-hidden="true" />
            {isFinderRunning && (
              <span
                className="absolute -bottom-1.5 size-1 rounded-full bg-green shadow-[0_0_6px_rgba(139,255,0,0.95)]"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onRestoreTerminal}
            aria-label={windowState === "minimized" ? "Restore krunal_os terminal" : "Open krunal_os terminal"}
            className={`${dockIconClass} border-green/45 bg-[#060c08]/95 text-green hover:border-green ${
              dockBouncing ? "animate-dock-bounce motion-reduce:animate-none" : ""
            }`}
          >
            <span className={dockTooltipClass}>
              {windowState === "minimized" ? "Restore Terminal" : "Terminal"}
            </span>
            <TerminalIcon className="size-5 md:size-6" strokeWidth={1.9} aria-hidden="true" />
            {isTerminalRunning && (
              <span
                className="absolute -bottom-1.5 size-1 rounded-full bg-green shadow-[0_0_6px_rgba(139,255,0,0.95)]"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenGui}
            aria-label="Open GUI Portfolio"
            className={`${dockIconClass} border-white/20 bg-gradient-to-br from-[#1d5438]/90 to-[#0e2a2c]/90 text-green-bright hover:border-green/55`}
          >
            <span className={dockTooltipClass}>Portfolio GUI</span>
            <LayoutGrid className="size-5 md:size-6" strokeWidth={1.8} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRunInTerminal("whoami")}
            aria-label="Run whoami in terminal"
            className={`${dockIconClass} hidden border-white/16 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright sm:flex`}
          >
            <span className={dockTooltipClass}>About (whoami)</span>
            <User className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRunInTerminal("experience")}
            aria-label="Run experience in terminal"
            className={`${dockIconClass} border-white/16 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright`}
          >
            <span className={dockTooltipClass}>Experience</span>
            <Briefcase className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRunInTerminal("skills")}
            aria-label="Run skills in terminal"
            className={`${dockIconClass} border-white/16 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright`}
          >
            <span className={dockTooltipClass}>Skills</span>
            <Code2 className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRunInTerminal("contact")}
            aria-label="Run contact in terminal"
            className={`${dockIconClass} border-white/16 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright`}
          >
            <span className={dockTooltipClass}>Contact</span>
            <Mail className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRunInTerminal("help")}
            aria-label="Run help in terminal"
            className={`${dockIconClass} hidden border-white/16 bg-white/[0.1] text-ink hover:border-green/45 hover:text-green-bright sm:flex`}
          >
            <span className={dockTooltipClass}>Help</span>
            <HelpCircle className="size-5 md:size-6" strokeWidth={1.75} aria-hidden="true" />
          </button>
          </div>

          {/* Animated separator + minimized window thumbnails (smooth Dock width expansion) */}
          <span
            aria-hidden="true"
            className={`h-8 shrink-0 self-center bg-white/18 transition-[width,margin,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              isTerminalInDock || isFinderInDock
                ? "ml-2.5 w-px opacity-100 sm:ml-3"
                : "ml-0 w-0 opacity-0"
            }`}
          />

          <div
            aria-hidden={!isTerminalInDock}
            className={`shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              isTerminalInDock
                ? "ml-2 w-14 scale-100 opacity-100 sm:ml-2.5 md:w-16"
                : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
            }`}
          >
            <button
              type="button"
              tabIndex={isTerminalInDock ? 0 : -1}
              onClick={onRestoreTerminal}
              aria-label="Restore minimized krunal_os window"
              className="group relative flex h-11 w-14 cursor-pointer flex-col overflow-visible rounded-[9px] border border-white/25 bg-[#070b08]/95 shadow-[0_8px_18px_rgba(0,0,0,0.55)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-green/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-12 md:w-16"
            >
              <span className={dockTooltipClass}>krunal_os — -zsh</span>
              <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[8px] border-b border-white/10 bg-white/10 px-1">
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
            className={`shrink-0 origin-center transition-[width,margin,opacity,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              isFinderInDock
                ? "ml-2 w-14 scale-100 opacity-100 sm:ml-2.5 md:w-16"
                : "pointer-events-none ml-0 w-0 scale-50 opacity-0"
            }`}
          >
            <button
              type="button"
              tabIndex={isFinderInDock ? 0 : -1}
              onClick={() => onOpenFinder()}
              aria-label="Restore minimized Finder window"
              className="group relative flex h-11 w-14 cursor-pointer flex-col overflow-visible rounded-[9px] border border-white/25 bg-[#0a120d]/95 shadow-[0_8px_18px_rgba(0,0,0,0.55)] transition-transform duration-150 ease-out hover:-translate-y-2 hover:scale-110 hover:border-green/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-bright md:h-12 md:w-16"
            >
              <span className={dockTooltipClass}>Finder — krunal_os</span>
              <span className="flex h-2.5 w-full items-center gap-0.5 rounded-t-[8px] border-b border-white/10 bg-white/10 px-1">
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
        </nav>
      )}
    </div>
  );
}
