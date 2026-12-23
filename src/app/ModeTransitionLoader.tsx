import { useEffect, useRef, useState } from "react";
import { appConfig } from "./appConfig";
import type { AppMode } from "../types/portfolio";
import { isSafeUrl } from "../utils/links";

interface ModeTransitionLoaderProps {
  targetMode: AppMode | null;
  phase: "idle" | "in" | "out";
}

const SCRAMBLE_CHARS = "abcdefghijkmnopqrstuvwxyz0123456789_-#*";
const START_TEXT = "krunal_gamit";
const MID_TEXT = "kook_geek";

function randomChar(): string {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
}

interface ScrambleChar {
  char: string;
  locked: boolean;
}

function buildScrambled(progress: number): ScrambleChar[] {
  const targetLen = Math.round(
    START_TEXT.length + (MID_TEXT.length - START_TEXT.length) * progress
  );
  const chars: ScrambleChar[] = [];

  for (let i = 0; i < targetLen; i += 1) {
    const targetChar = MID_TEXT[i] ?? "";
    if (progress > 0.78 && targetChar === "_") {
      chars.push({ char: "_", locked: true });
    } else if (progress > 0.72 && (i === 0 || targetChar === "g")) {
      chars.push({ char: targetChar, locked: true });
    } else if (progress > 0.9) {
      chars.push({ char: targetChar, locked: true });
    } else {
      chars.push({ char: randomChar(), locked: false });
    }
  }
  return chars;
}

interface FrameState {
  progress: number;
  stage: "start" | "scramble" | "morph" | "collapse" | "kg" | "italic" | "underscore";
  scrambled: ScrambleChar[];
}

function getStage(p: number): FrameState["stage"] {
  if (p < 0.12) return "start";
  if (p < 0.62) return "scramble";
  if (p < 0.72) return "morph";
  if (p < 0.81) return "collapse";
  if (p < 0.88) return "kg";
  if (p < 0.94) return "italic";
  return "underscore";
}

function CodeMorphLogo({ durationMs }: { durationMs: number }) {
  const [frame, setFrame] = useState<FrameState>({
    progress: 0,
    stage: "start",
    scrambled: START_TEXT.split("").map((char) => ({ char, locked: true }))
  });
  const lastScrambleRef = useRef(0);

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / durationMs);
      const stage = getStage(p);

      if (stage === "scramble") {
        const localP = (p - 0.12) / 0.5;
        if (now - lastScrambleRef.current >= 50) {
          lastScrambleRef.current = now;
          setFrame({
            progress: p,
            stage,
            scrambled: buildScrambled(localP)
          });
        }
      } else {
        setFrame((prev) =>
          prev.stage === stage && Math.abs(prev.progress - p) < 0.015
            ? prev
            : { progress: p, stage, scrambled: prev.scrambled }
        );
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [durationMs]);

  const { stage, progress, scrambled } = frame;

  const dimOpacity =
    stage === "morph"
      ? Math.max(0.12, 1 - (progress - 0.62) / 0.1)
      : stage === "start" || stage === "scramble"
        ? 1
        : 0;

  const isCollapsed =
    stage === "collapse" || stage === "kg" || stage === "italic" || stage === "underscore";
  const isItalic = stage === "italic" || stage === "underscore";
  const showLetters = stage !== "underscore";

  const baseTextClass =
    "font-mono text-[clamp(22px,4.5vw,30px)] font-medium leading-none tracking-[0.01em] text-green/85 [text-shadow:0_0_12px_rgba(139,255,0,0.14)]";

  return (
    <div className="flex min-h-[44px] items-center justify-center overflow-hidden px-4">
      {stage === "start" && <span className={baseTextClass}>{START_TEXT}</span>}

      {stage === "scramble" && (
        <span className={`${baseTextClass} whitespace-pre tabular-nums`}>
          {scrambled.map((item, idx) => (
            <span
              key={idx}
              className={item.locked ? "text-green/90" : "text-ink-dim/70"}
            >
              {item.char}
            </span>
          ))}
        </span>
      )}

      {(stage === "morph" || isCollapsed) && (
        <span
          className={`${baseTextClass} inline-flex items-baseline transition-transform duration-300 ease-out ${
            isItalic ? "-skew-x-[8deg]" : "skew-x-0"
          }`}
        >
          <span
            className="inline-block overflow-hidden transition-[max-width,opacity] duration-300 ease-out"
            style={{
              opacity: showLetters ? 1 : 0,
              maxWidth: showLetters ? "1.2ch" : "0ch"
            }}
          >
            k
          </span>
          <span
            className="inline-block overflow-hidden align-baseline transition-[max-width,opacity] duration-300 ease-out"
            style={{
              opacity: isCollapsed ? 0 : dimOpacity,
              maxWidth: isCollapsed ? "0ch" : "3.4ch"
            }}
          >
            ook
          </span>
          <span className="inline-block text-green/90">_</span>
          <span
            className="inline-block overflow-hidden transition-[max-width,opacity] duration-300 ease-out"
            style={{
              opacity: showLetters ? 1 : 0,
              maxWidth: showLetters ? "1.2ch" : "0ch"
            }}
          >
            g
          </span>
          <span
            className="inline-block overflow-hidden align-baseline transition-[max-width,opacity] duration-300 ease-out"
            style={{
              opacity: isCollapsed ? 0 : dimOpacity,
              maxWidth: isCollapsed ? "0ch" : "3.4ch"
            }}
          >
            eek
          </span>
        </span>
      )}
    </div>
  );
}

export function ModeTransitionLoader({ targetMode, phase }: ModeTransitionLoaderProps) {
  if (!targetMode || phase === "idle") return null;

  const customGif = isSafeUrl(appConfig.modeSwitchLoaderGif)
    ? appConfig.modeSwitchLoaderGif.trim()
    : "";
  const durationMs = Math.max(600, appConfig.modeSwitchDuration);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={
        targetMode === "gui"
          ? "Switching to graphical portfolio"
          : "Switching to KRUNAL_OS"
      }
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#050805]/94 px-6 backdrop-blur-xl select-none ${
        phase === "out"
          ? "pointer-events-none animate-loader-fade-out motion-reduce:animate-none"
          : "animate-loader-fade-in motion-reduce:animate-none"
      }`}
    >
      <div className="flex flex-col items-center gap-3.5">
        {customGif ? (
          <img
            src={customGif}
            alt="krunal_gamit transitioning to kook_geek"
            className="h-auto w-[min(280px,76vw)] object-contain opacity-90"
          />
        ) : (
          <CodeMorphLogo durationMs={durationMs} />
        )}

        <div className="h-px w-32 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full w-full origin-left rounded-full bg-green/65 motion-reduce:animate-none"
            style={{
              animation: `loader-bar ${durationMs}ms cubic-bezier(0.4, 0, 0.2, 1) both`
            }}
          />
        </div>
      </div>

      <div className="mt-4 font-mono text-[10.5px] tracking-[0.16em] text-ink-dim/75 uppercase">
        {targetMode === "gui" ? "Opening GUI" : "Opening KRUNAL_OS"}
      </div>
    </div>
  );
}
