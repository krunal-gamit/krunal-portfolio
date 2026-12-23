import { useEffect, useState, useCallback, useRef } from "react";
import { appConfig } from "../../app/appConfig";
import { ASCII_BANNER_DESKTOP, ASCII_BANNER_MOBILE } from "./asciiBanner";

const BOOT_LOGS = [
  { addr: "0x001A", msg: "initializing krunal_os kernel_ui..." },
  { addr: "0x004F", msg: "mounting virtual portfolio filesystem..." },
  { addr: "0x008C", msg: "loading display fonts & phosphor palette..." },
  { addr: "0x0112", msg: "verifying module integrity checksums..." },
  { addr: "0x019E", msg: "indexing experience_records [3/3]..." },
  { addr: "0x024A", msg: "compiling skill_graph & toolsets..." },
  { addr: "0x02B7", msg: "syncing profile & education modules..." },
  { addr: "0x0350", msg: "binding command_registry & aliases..." },
  { addr: "0x03F8", msg: "hydrating interactive shell environment..." },
  { addr: "0x04A1", msg: "allocating tty0 buffer & history store..." },
  { addr: "0x052D", msg: "establishing guest@krunal_os session..." }
] as const;

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"] as const;
const BAR_WIDTH_MOBILE = 24;
const BAR_WIDTH_DESKTOP = 48;

export function BootSequence({ onSkip }: { onSkip: () => void }) {
  const [progress, setProgress] = useState(0);
  const [spinnerIdx, setSpinnerIdx] = useState(0);
  const onSkipRef = useRef(onSkip);
  const finishedRef = useRef(false);
  const finishTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    onSkipRef.current = onSkip;
  }, [onSkip]);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (finishTimeoutRef.current !== null) {
      window.clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = null;
    }
    onSkipRef.current();
  }, []);

  useEffect(() => {
    const totalDuration = Math.max(1000, appConfig.bootDuration);
    const startTime = performance.now();
    let rafId = 0;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finish();
        return;
      }
      if (e.key === " " || e.key === "Enter") {
        const target = e.target as HTMLElement | null;
        if (target && ["BUTTON", "A", "INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
          return;
        }
        e.preventDefault();
        finish();
      }
    };

    window.addEventListener("keydown", handleKey);

    const spinnerId = window.setInterval(() => {
      setSpinnerIdx((prev) => (prev + 1) % SPINNER_FRAMES.length);
    }, 65);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(1, elapsed / totalDuration);
      setProgress(pct);

      if (pct < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finishTimeoutRef.current = window.setTimeout(finish, 200);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("keydown", handleKey);
      window.clearInterval(spinnerId);
      window.cancelAnimationFrame(rafId);
      if (finishTimeoutRef.current !== null) {
        window.clearTimeout(finishTimeoutRef.current);
        finishTimeoutRef.current = null;
      }
    };
  }, [finish]);

  const pctInt = Math.round(progress * 100);
  const mobileFilled = Math.round(progress * BAR_WIDTH_MOBILE);
  const mobileBar = `${"█".repeat(mobileFilled)}${"░".repeat(BAR_WIDTH_MOBILE - mobileFilled)}`;
  const desktopFilled = Math.round(progress * BAR_WIDTH_DESKTOP);
  const desktopBar = `${"█".repeat(desktopFilled)}${"░".repeat(BAR_WIDTH_DESKTOP - desktopFilled)}`;

  const activeIndex = Math.min(
    BOOT_LOGS.length - 1,
    Math.floor(progress * BOOT_LOGS.length)
  );
  const completedLogs =
    progress >= 1 ? BOOT_LOGS : BOOT_LOGS.slice(0, activeIndex);
  const activeLog = BOOT_LOGS[activeIndex];
  const isDone = progress >= 1;

  return (
    <div onClick={finish} role="status" aria-live="polite" className="cursor-pointer select-none">
      <span className="sr-only">Loading KRUNAL_OS, {pctInt}% complete</span>

      {/* Exact same left-aligned ASCII banner position as TerminalIntro */}
      <pre
        aria-hidden="true"
        className="no-scrollbar mb-2 hidden overflow-x-auto font-mono text-[clamp(8.5px,1.75vw,16.5px)] leading-[1.06] font-normal tracking-normal text-green [text-shadow:0_0_16px_rgba(139,255,0,0.28)] sm:block"
      >
        {ASCII_BANNER_DESKTOP}
      </pre>
      <pre
        aria-hidden="true"
        className="no-scrollbar mb-2 overflow-x-auto font-mono text-[clamp(8px,3.2vw,12px)] leading-[1.1] font-normal tracking-normal text-green [text-shadow:0_0_12px_rgba(139,255,0,0.25)] sm:hidden"
      >
        {ASCII_BANNER_MOBILE}
      </pre>

      {/* Inline hacker-style boot stream directly below the banner */}
      <div className="mt-3 w-full space-y-1 font-mono text-[12px] leading-[1.55] md:text-[12.5px]">
        <div className="mb-2 flex items-center gap-1.5 text-green-muted">
          <span className="shrink-0 whitespace-nowrap">
            ┌──[ <span className="text-green-bright">BOOT</span> ]
          </span>
          <span className="h-px flex-1 bg-green-muted/45" aria-hidden="true" />
        </div>

        <div className="space-y-0.5 pl-1">
          {completedLogs.map((log) => (
            <div key={log.addr} className="flex items-center gap-2 truncate text-ink-dim/85">
              <span className="shrink-0 text-green-muted" aria-hidden="true">├─</span>
              <span className="shrink-0 text-green/80">[ OK ]</span>
              <span className="hidden shrink-0 text-green-muted/75 tabular-nums sm:inline">
                {log.addr}
              </span>
              <span className="truncate">{log.msg.replace(/\.\.\.$/, "")}</span>
            </div>
          ))}

          {!isDone && activeLog && (
            <div className="flex items-center gap-2 truncate text-green-bright">
              <span className="shrink-0 text-green-muted" aria-hidden="true">└─</span>
              <span className="inline-block w-[1.2ch] shrink-0 text-green" aria-hidden="true">
                {SPINNER_FRAMES[spinnerIdx]}
              </span>
              <span className="hidden shrink-0 text-green-muted tabular-nums sm:inline">
                {activeLog.addr}
              </span>
              <span className="truncate">{activeLog.msg}</span>
            </div>
          )}

          {isDone && (
            <div className="flex items-center gap-2 text-green-bright">
              <span className="shrink-0 text-green-muted" aria-hidden="true">└─</span>
              <span className="shrink-0 text-green">[ OK ]</span>
              <span>session established — ready.</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pt-2.5 pl-1">
          <span className="min-w-0 truncate text-green tabular-nums sm:hidden" aria-hidden="true">
            <span className="text-green-muted">[</span>
            {mobileBar}
            <span className="text-green-muted">]</span>
          </span>
          <span className="hidden min-w-0 truncate text-green tabular-nums sm:inline" aria-hidden="true">
            <span className="text-green-muted">[</span>
            {desktopBar}
            <span className="text-green-muted">]</span>
          </span>
          <span className="shrink-0 font-semibold text-green-bright tabular-nums">
            {String(pctInt).padStart(3, " ")}%
          </span>
        </div>

        <div className="pt-1.5 pl-1 text-[11px] text-ink-dim/65">
          [*] Click or press ESC / SPACE / ENTER to skip
        </div>
      </div>
    </div>
  );
}
