import { useApp } from "../../app/AppProvider";
import { ASCII_BANNER_DESKTOP, ASCII_BANNER_MOBILE } from "./asciiBanner";

export function TerminalIntro() {
  const { profile } = useApp();

  return (
    <div className="mb-4">
      <h1 className="sr-only">
        KRUNAL_OS — {profile.name}, {profile.role}
      </h1>

      {/* Desktop / Tablet ANSI Shadow symbol banner */}
      <pre
        aria-hidden="true"
        className="no-scrollbar mb-2 hidden overflow-x-auto font-mono text-[clamp(8.5px,1.75vw,16.5px)] leading-[1.06] font-normal tracking-normal text-green [text-shadow:0_0_16px_rgba(139,255,0,0.28)] select-none sm:block"
      >
        {ASCII_BANNER_DESKTOP}
      </pre>

      {/* Mobile compact symbol banner */}
      <pre
        aria-hidden="true"
        className="no-scrollbar mb-2 overflow-x-auto font-mono text-[clamp(8px,3.2vw,12px)] leading-[1.1] font-normal tracking-normal text-green [text-shadow:0_0_12px_rgba(139,255,0,0.25)] select-none sm:hidden"
      >
        {ASCII_BANNER_MOBILE}
      </pre>

      {/* Kali-style attribution / version divider */}
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-ink-dim">
        <span className="text-green-bright">[ {profile.name.toUpperCase()} ]</span>
        <span aria-hidden="true">::</span>
        <span>portfolio-cli</span>
        <span aria-hidden="true">::</span>
        <span className="text-green">STATUS: ONLINE</span>
      </div>

      {/* Kali-style left-anchored info tree (never breaks on narrow viewports) */}
      <div className="w-full space-y-1 font-mono text-[12.5px] leading-[1.6] md:text-[13px]">
        <div className="text-green-muted">
          <span aria-hidden="true">┌──(</span>
          <span className="text-green-bright">krunal_os</span>
          <span aria-hidden="true">)-[</span>
          <span className="text-ink-muted">system-info</span>
          <span aria-hidden="true">]</span>
        </div>
        <div className="flex gap-2">
          <span className="shrink-0 text-green-muted select-none" aria-hidden="true">├─</span>
          <div>
            <span className="text-green">[+]</span>{" "}
            <span className="inline-block w-[6.5ch] text-ink-dim">Role</span>
            <span className="text-ink-dim">: </span>
            <span className="text-ink">{profile.role}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="shrink-0 text-green-muted select-none" aria-hidden="true">├─</span>
          <div>
            <span className="text-green">[+]</span>{" "}
            <span className="inline-block w-[6.5ch] text-ink-dim">Focus</span>
            <span className="text-ink-dim">: </span>
            <span className="text-green-bright">{profile.focus.join(" · ")}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="shrink-0 text-green-muted select-none" aria-hidden="true">├─</span>
          <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-1">
            <div className="shrink-0 whitespace-nowrap">
              <span className="text-green">[+]</span>{" "}
              <span className="inline-block w-[6.5ch] text-ink-dim">Bio</span>
              <span className="text-ink-dim">:</span>
            </div>
            <p className="text-ink-muted">{profile.summary}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="shrink-0 text-green-muted select-none" aria-hidden="true">└─</span>
          <div className="text-ink-dim">
            <span className="text-warning">[*]</span> Type{" "}
            <span className="text-green">help</span> or select a module below to explore.
          </div>
        </div>
      </div>
    </div>
  );
}
