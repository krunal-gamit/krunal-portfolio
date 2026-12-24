import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { estimateSynthDurationSec } from "../../../data/musicLibrary";
import { LofiSceneArt } from "./LofiSceneArt";
import type { LofiPlayerController } from "./useLofiPlayer";

interface DesktopMusicWidgetProps {
  player: LofiPlayerController;
  onOpenFull: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function DesktopMusicWidget({ player, onOpenFull }: DesktopMusicWidgetProps) {
  const { currentTrack, activeScene, stationLabel, feel, isPlaying, synthProgress, fileTime } = player;

  const estTotal =
    currentTrack.kind === "synth"
      ? estimateSynthDurationSec(currentTrack, feel.bpm)
      : fileTime.duration;
  const elapsedSec =
    currentTrack.kind === "file"
      ? fileTime.current
      : synthProgress.total > 0 && isPlaying
        ? Math.round((synthProgress.step / synthProgress.total) * estTotal)
        : 0;

  const progressPct =
    currentTrack.kind === "file"
      ? fileTime.duration > 0
        ? Math.min(100, Math.round((fileTime.current / fileTime.duration) * 100))
        : 0
      : synthProgress.total > 0 && isPlaying
        ? Math.round((synthProgress.step / synthProgress.total) * 100)
        : 0;

  const durationLabel =
    currentTrack.kind === "file" ? formatTime(fileTime.duration) : `~${formatTime(estTotal)}`;

  return (
    <div className="group/widget flex h-full w-full flex-row overflow-hidden rounded-[18px] border border-white/[0.16] bg-white/[0.06] shadow-[0_18px_44px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:border-white/[0.22] hover:bg-white/[0.08] sm:flex-col sm:rounded-[20px] lg:rounded-[22px]">
      {/* Animated lo-fi cover: side thumbnail on mobile, balanced cover in 3-col tablet row & desktop stack */}
      <button
        type="button"
        onClick={onOpenFull}
        aria-label={`Open Lo-Fi Hymns player — ${currentTrack.title}`}
        className="relative block w-[124px] shrink-0 cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-bright sm:h-[96px] sm:w-full md:h-[112px] lg:h-[138px] xl:h-[152px]"
      >
        <LofiSceneArt
          scene={activeScene}
          playing={isPlaying}
          className="transition-transform duration-700 ease-out group-hover/widget:scale-[1.03] motion-reduce:transition-none"
        />

        {/* Subtle vignette so badges stay crisp */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a07]/80 via-[#050a07]/10 to-[#050a07]/30"
          aria-hidden="true"
        />

        {/* Top-left live / status pill */}
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/[0.16] bg-black/50 px-1.5 py-0.5 font-mono text-[8.5px] font-medium tracking-[0.1em] text-ink/90 uppercase backdrop-blur-md lg:top-2.5 lg:left-3 lg:gap-1.5 lg:px-2 lg:text-[9.5px] lg:tracking-[0.12em]">
          <span
            className={`size-1.5 rounded-full ${
              isPlaying
                ? "bg-green shadow-[0_0_8px_rgba(139,255,0,0.95)]"
                : "bg-ink-dim/70"
            }`}
            aria-hidden="true"
          />
          <span className="lg:hidden">{isPlaying ? "Live" : "Lo-Fi"}</span>
          <span className="hidden lg:inline">{isPlaying ? "Now Playing" : "Lo-Fi Hymns"}</span>
        </span>

        {/* Animated 3-bar equalizer */}
        <span
          className="absolute right-2 bottom-2 flex h-3.5 items-end gap-[2px] rounded-full border border-white/[0.12] bg-black/45 px-1.5 py-0.5 backdrop-blur-md sm:top-2 sm:bottom-auto lg:top-2.5 lg:right-3 lg:h-4 lg:gap-[2.5px] lg:px-2 lg:py-1"
          aria-hidden="true"
        >
          {[0.9, 1.15, 0.78].map((dur, idx) => (
            <span
              key={dur}
              className={`lofi-eq-bar h-2 w-[2px] origin-bottom rounded-full lg:w-[2.5px] ${
                isPlaying ? "bg-green-bright" : "bg-ink-dim/55"
              }`}
              style={
                isPlaying
                  ? {
                      animation: `lofi-eq ${dur}s ease-in-out infinite`,
                      animationDelay: `${idx * 0.18}s`
                    }
                  : { transform: "scaleY(0.32)" }
              }
            />
          ))}
        </span>

        {/* Track counter (tablet/desktop banner) */}
        <span className="absolute right-2.5 bottom-1.5 hidden font-mono text-[9px] tracking-[0.06em] text-ink/75 tabular-nums sm:block lg:right-3 lg:bottom-2 lg:text-[9.5px]">
          {player.trackIndex + 1}/{player.tracks.length}
        </span>
      </button>

      {/* Track info + inline controls (stacked footer on narrow 3-col tablets, horizontal row on phone & desktop) */}
      <div className="flex min-w-0 flex-1 flex-col justify-between px-3 py-2.5 sm:px-3.5 sm:py-2.5 lg:px-4 lg:pt-2.5 lg:pb-3">
        <div className="flex items-center justify-between gap-2 sm:block lg:flex">
          <button
            type="button"
            onClick={onOpenFull}
            className="block w-full min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-green-bright"
          >
            <div className="truncate font-display text-[13px] leading-tight font-semibold text-ink transition-colors group-hover/widget:text-green-bright md:text-[13.5px] lg:text-[14.5px] lg:leading-snug">
              {stationLabel}
            </div>
            <div className="mt-0.5 truncate font-mono text-[9.5px] text-ink-dim md:text-[10px] lg:text-[10.5px]">
              {currentTrack.title} · {feel.bpm} BPM
            </div>
          </button>

          {/* Inline controls on phone & desktop */}
          <div className="flex shrink-0 items-center gap-0.5 sm:hidden lg:flex">
            <button
              type="button"
              onClick={player.goPrev}
              aria-label="Previous hymn"
              className="flex size-6 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink lg:size-7"
            >
              <SkipBack className="size-3 lg:size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={player.togglePlay}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_16px_rgba(139,255,0,0.28)] transition-colors hover:bg-green-bright lg:size-8"
            >
              {isPlaying ? (
                <Pause className="size-3 lg:size-3.5" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 size-3 lg:size-3.5" strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={player.goNext}
              aria-label="Next hymn"
              className="flex size-6 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink lg:size-7"
            >
              <SkipForward className="size-3 lg:size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Hairline progress bar */}
        <div className="mt-2 flex items-center gap-1.5 font-mono text-[9px] text-ink-dim tabular-nums sm:mt-2 sm:block lg:mt-2.5 lg:flex lg:gap-2 lg:text-[9.5px]">
          <span className="shrink-0 sm:hidden lg:inline">{formatTime(elapsedSec)}</span>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/[0.1] sm:h-[2.5px] sm:w-full" aria-hidden="true">
            <div
              className="h-full rounded-full bg-green/80 transition-[width] duration-500 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0 sm:hidden lg:inline">{durationLabel}</span>
        </div>

        {/* Tablet 3-column footer: timestamps flanking crisp transport buttons */}
        <div className="mt-2 hidden items-center justify-between gap-1 font-mono text-[9px] text-ink-dim tabular-nums sm:flex lg:hidden">
          <span className="shrink-0">{formatTime(elapsedSec)}</span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={player.goPrev}
              aria-label="Previous hymn"
              className="flex size-6 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
            >
              <SkipBack className="size-3" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={player.togglePlay}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="flex size-7 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_14px_rgba(139,255,0,0.28)] transition-colors hover:bg-green-bright"
            >
              {isPlaying ? (
                <Pause className="size-3" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 size-3" strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={player.goNext}
              aria-label="Next hymn"
              className="flex size-6 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
            >
              <SkipForward className="size-3" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <span className="shrink-0">{durationLabel}</span>
        </div>
      </div>
    </div>
  );
}
