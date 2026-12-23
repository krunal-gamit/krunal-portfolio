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
  const { currentTrack, isPlaying, synthProgress, fileTime } = player;

  const estTotal = currentTrack.kind === "synth" ? estimateSynthDurationSec(currentTrack) : fileTime.duration;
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

  return (
    <div className="group/widget w-full overflow-hidden rounded-[22px] border border-white/[0.16] bg-white/[0.06] shadow-[0_20px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 transition-colors duration-150 hover:border-white/[0.22] hover:bg-white/[0.08]">
      {/* Animated lo-fi cover banner */}
      <button
        type="button"
        onClick={onOpenFull}
        aria-label={`Open Lo-Fi Hymns player — ${currentTrack.title}`}
        className="relative block h-[96px] w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-green-bright md:h-[118px]"
      >
        <LofiSceneArt
          scene={currentTrack.scene}
          playing={isPlaying}
          className="transition-transform duration-700 ease-out group-hover/widget:scale-[1.03] motion-reduce:transition-none"
        />

        {/* Subtle bottom vignette so text/controls stay crisp */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a07]/85 via-[#050a07]/15 to-[#050a07]/35"
          aria-hidden="true"
        />

        {/* Top-left live / status pill */}
        <span className="absolute top-2.5 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/[0.16] bg-black/45 px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.12em] text-ink/90 uppercase backdrop-blur-md">
          <span
            className={`size-1.5 rounded-full ${
              isPlaying
                ? "bg-green shadow-[0_0_8px_rgba(139,255,0,0.95)]"
                : "bg-ink-dim/70"
            }`}
            aria-hidden="true"
          />
          <span>{isPlaying ? "Now Playing" : "Lo-Fi Hymns"}</span>
        </span>

        {/* Top-right smooth 3-bar equalizer */}
        <span
          className="absolute top-2.5 right-3 flex h-4 items-end gap-[2.5px] rounded-full border border-white/[0.12] bg-black/40 px-2 py-1 backdrop-blur-md"
          aria-hidden="true"
        >
          {[0.9, 1.15, 0.78].map((dur, idx) => (
            <span
              key={dur}
              className={`lofi-eq-bar h-2 w-[2.5px] origin-bottom rounded-full ${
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

        {/* Subtle track counter bottom-right */}
        <span className="absolute right-3 bottom-2 font-mono text-[9.5px] tracking-[0.06em] text-ink/70 tabular-nums">
          {player.trackIndex + 1}/{player.tracks.length}
        </span>
      </button>

      {/* Track info + inline desktop controls */}
      <div className="px-4 pt-2.5 pb-3 sm:px-4.5">
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onOpenFull}
            className="min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-green-bright"
          >
            <div className="truncate font-display text-[14.5px] leading-snug font-semibold text-ink transition-colors group-hover/widget:text-green-bright">
              {currentTrack.title}
            </div>
            <div className="truncate font-mono text-[10.5px] text-ink-dim">
              {currentTrack.note ?? currentTrack.artist}
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={player.goPrev}
              aria-label="Previous hymn"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
            >
              <SkipBack className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={player.togglePlay}
              aria-label={isPlaying ? "Pause music" : "Play music"}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_16px_rgba(139,255,0,0.28)] transition-colors hover:bg-green-bright"
            >
              {isPlaying ? (
                <Pause className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 size-3.5" strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={player.goNext}
              aria-label="Next hymn"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-white/[0.1] hover:text-ink"
            >
              <SkipForward className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Hairline progress bar + tiny duration hint */}
        <div className="mt-2.5 flex items-center gap-2 font-mono text-[9.5px] text-ink-dim tabular-nums">
          <span className="shrink-0">{formatTime(elapsedSec)}</span>
          <div className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/[0.1]" aria-hidden="true">
            <div
              className="h-full rounded-full bg-green/80 transition-[width] duration-500 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="shrink-0">
            {currentTrack.kind === "file" ? formatTime(fileTime.duration) : `~${formatTime(estTotal)}`}
          </span>
        </div>
      </div>
    </div>
  );
}
