import { useEffect, useState } from "react";
import {
  CloudRain,
  Disc3,
  Drum,
  Maximize2,
  Minimize2,
  Minus,
  Music2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import { estimateSynthDurationSec, type LofiSceneId } from "../../../data/musicLibrary";
import { LofiSceneArt } from "./LofiSceneArt";
import type { LofiPlayerController } from "./useLofiPlayer";

interface MusicPlayerProps {
  player: LofiPlayerController;
  isMinimized?: boolean;
  onMinimize: () => void;
  onClose: () => void;
}

const SCENE_LABELS: Record<LofiSceneId, string> = {
  desk: "Study Desk",
  rain_window: "Rainy Window",
  night_campus: "Night Sky",
  guitar_corner: "Guitar Corner"
};

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function EqBars({ playing, size = "sm" }: { playing: boolean; size?: "sm" | "md" }) {
  const heightClass = size === "md" ? "h-4" : "h-3";
  const barH = size === "md" ? "h-3.5" : "h-2.5";
  return (
    <span className={`flex ${heightClass} shrink-0 items-end gap-[2.5px]`} aria-hidden="true">
      {[0.88, 1.18, 0.74].map((dur, idx) => (
        <span
          key={dur}
          className={`lofi-eq-bar ${barH} w-[2.5px] origin-bottom rounded-full ${
            playing ? "bg-green-bright" : "bg-ink-dim/50"
          }`}
          style={
            playing
              ? {
                  animation: `lofi-eq ${dur}s ease-in-out infinite`,
                  animationDelay: `${idx * 0.16}s`
                }
              : { transform: "scaleY(0.32)" }
          }
        />
      ))}
    </span>
  );
}

export function MusicPlayer({
  player,
  isMinimized = false,
  onMinimize,
  onClose
}: MusicPlayerProps) {
  const [isMaximized, setIsMaximized] = useState(false);

  const {
    tracks,
    trackIndex,
    currentTrack,
    isPlaying,
    volume,
    muted,
    repeat,
    shuffle,
    vinylOn,
    rainOn,
    beatsOn,
    synthProgress,
    fileTime,
    fileError
  } = player;
  const effectiveVolume = muted ? 0 : volume;

  useEffect(() => {
    if (isMinimized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMinimized, onClose]);

  const handleClose = () => {
    player.stop();
    onClose();
  };

  const synthTotalSec = currentTrack.kind === "synth" ? estimateSynthDurationSec(currentTrack) : 0;
  const synthPct =
    synthProgress.total > 0 ? Math.round((synthProgress.step / synthProgress.total) * 100) : 0;
  const synthElapsedSec =
    synthProgress.total > 0 && isPlaying
      ? Math.round((synthProgress.step / synthProgress.total) * synthTotalSec)
      : 0;

  const totalSynthMins = Math.round(
    tracks.reduce(
      (sum, t) => sum + (t.kind === "synth" ? estimateSynthDurationSec(t) : 0),
      0
    ) / 60
  );

  return (
    <div
      className={
        isMinimized
          ? "hidden"
          : `fixed inset-0 z-[125] flex items-center justify-center bg-black/58 backdrop-blur-md ${
              isMaximized ? "p-0" : "p-3 sm:p-5"
            }`
      }
      onMouseDown={(e) => {
        if (!isMaximized && e.target === e.currentTarget) onMinimize();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="iKG OS Lo-Fi Music Player"
        className={`animate-mac-open relative flex w-full flex-col overflow-hidden bg-[#080f0b]/95 font-sans text-ink backdrop-blur-2xl backdrop-saturate-150 transition-[max-width,height,border-radius] duration-250 ease-out motion-reduce:animate-none motion-reduce:transition-none ${
          isMaximized
            ? "h-dvh max-w-none rounded-none border-none shadow-none"
            : "max-h-[calc(100dvh-24px)] max-w-[780px] rounded-[22px] border border-white/[0.14] shadow-[0_32px_90px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)]"
        }`}
      >
        {/* macOS title bar */}
        <header
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            setIsMaximized((prev) => !prev);
          }}
          className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.025] px-3.5 select-none sm:px-4"
        >
          <div className="group flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close Music and stop playback"
              title="Close"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57]">
                <X
                  className="size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize Music (keeps playing)"
              title="Minimize (keeps playing)"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e]">
                <Minus
                  className="size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsMaximized((prev) => !prev)}
              aria-label={isMaximized ? "Restore Music window" : "Maximize Music window"}
              aria-pressed={isMaximized}
              title={isMaximized ? "Restore" : "Maximize"}
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#1aab29]/80 bg-gradient-to-b from-[#3ad951] to-[#28c840]">
                {isMaximized ? (
                  <Minimize2
                    className="size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                ) : (
                  <Maximize2
                    className="size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
            <span className="ml-1.5 flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-ink/85">
              <Music2 className="size-3.5 shrink-0 text-green" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">Lo-Fi Hymns</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-ink-dim uppercase">
            <span className="hidden sm:inline">{SCENE_LABELS[currentTrack.scene]}</span>
            <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5">
              {currentTrack.kind === "synth" ? "Built-in synth" : "Local audio"}
            </span>
          </div>
        </header>

        {/* Two-column studio body (stacks on mobile) */}
        <div
          className={`no-scrollbar grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12 md:overflow-hidden ${
            isMaximized ? "mx-auto w-full max-w-[1040px] items-center" : ""
          }`}
        >
          {/* Left column: Animated cover + transport + ambience mixer */}
          <section className="flex flex-col justify-between p-4 sm:p-5 md:col-span-7 md:p-6">
            <div>
              {/* Lush animated scene frame */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.14] bg-[#060c09] shadow-[0_22px_54px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16)]">
                <LofiSceneArt scene={currentTrack.scene} playing={isPlaying} />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a07]/72 via-transparent to-[#050a07]/25"
                  aria-hidden="true"
                />

                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/[0.16] bg-black/45 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.12em] text-ink/90 uppercase backdrop-blur-md">
                  <span
                    className={`size-1.5 rounded-full ${
                      isPlaying
                        ? "bg-green shadow-[0_0_8px_rgba(139,255,0,0.95)]"
                        : "bg-ink-dim/70"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isPlaying ? "Playing" : "Paused"}</span>
                </div>

                <div className="absolute top-3 right-3 rounded-full border border-white/[0.12] bg-black/40 px-2.5 py-1 font-mono text-[9.5px] tracking-[0.06em] text-ink/80 backdrop-blur-md">
                  {SCENE_LABELS[currentTrack.scene]}
                </div>

                <div className="absolute right-3 bottom-3 flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/45 px-2.5 py-1 backdrop-blur-md">
                  <EqBars playing={isPlaying} size="md" />
                  <span className="font-mono text-[9.5px] text-ink/80 tabular-nums">
                    {currentTrack.kind === "synth" ? `${currentTrack.bpm} BPM` : "MP3"}
                  </span>
                </div>
              </div>

              {/* Track metadata */}
              <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
                    {currentTrack.title}
                  </h2>
                  <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                    {currentTrack.artist}
                  </p>
                </div>
                {currentTrack.note && (
                  <span className="shrink-0 rounded-full border border-green/25 bg-green/[0.08] px-2.5 py-1 font-mono text-[10px] text-green-bright/90">
                    {currentTrack.note}
                  </span>
                )}
              </div>

              {fileError && (
                <div className="mt-3 rounded-xl border border-error/35 bg-error/10 px-3 py-2 text-[11.5px] text-error">
                  {fileError}
                </div>
              )}

              {/* Progress / seek bar */}
              <div className="mt-4">
                {currentTrack.kind === "file" ? (
                  <>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, fileTime.duration)}
                      step={0.5}
                      value={Math.min(fileTime.current, fileTime.duration || 0)}
                      onChange={(e) => player.seek(Number(e.target.value))}
                      aria-label="Seek track"
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                    />
                    <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-ink-dim tabular-nums">
                      <span>{formatTime(fileTime.current)}</span>
                      <span>{formatTime(fileTime.duration)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green to-green-bright transition-[width] duration-500 ease-linear"
                        style={{ width: `${isPlaying ? synthPct : 0}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between font-mono text-[10.5px] text-ink-dim tabular-nums">
                      <span>{formatTime(synthElapsedSec)}</span>
                      <span>
                        {isPlaying
                          ? `Bar ${synthProgress.step}/${synthProgress.total} · loops gently`
                          : "16-bar arrangement · ready"}
                      </span>
                      <span>~{formatTime(synthTotalSec)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Transport + volume + ambience toggles */}
            <div className="mt-4 space-y-3.5">
              <div className="flex items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={player.toggleShuffle}
                  aria-pressed={shuffle}
                  aria-label="Toggle shuffle"
                  className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    shuffle
                      ? "bg-green/12 text-green-bright"
                      : "text-ink-dim hover:bg-white/[0.06] hover:text-ink"
                  }`}
                >
                  <Shuffle className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.goPrev}
                  aria-label="Previous track"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
                >
                  <SkipBack className="size-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.togglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="flex size-13 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_28px_rgba(139,255,0,0.34)] transition-transform duration-150 hover:scale-[1.04] hover:bg-green-bright active:scale-[0.98]"
                >
                  {isPlaying ? (
                    <Pause className="size-5.5" strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 size-5.5" strokeWidth={2.4} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={player.goNext}
                  aria-label="Next track"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
                >
                  <SkipForward className="size-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.toggleRepeat}
                  aria-pressed={repeat}
                  aria-label="Toggle repeat"
                  className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    repeat
                      ? "bg-green/12 text-green-bright"
                      : "text-ink-dim hover:bg-white/[0.06] hover:text-ink"
                  }`}
                >
                  <Repeat className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.07] pt-3">
                <div className="flex min-w-[130px] flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={player.toggleMute}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="cursor-pointer text-ink-muted hover:text-green-bright"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="size-4" strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-4" strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={effectiveVolume}
                    onChange={(e) => player.setVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.14] accent-green"
                  />
                </div>

                {currentTrack.kind === "synth" && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={player.toggleVinyl}
                      aria-pressed={vinylOn}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] transition-colors ${
                        vinylOn
                          ? "border-green/40 bg-green/12 text-green-bright"
                          : "border-white/[0.1] bg-white/[0.02] text-ink-dim hover:text-ink-muted"
                      }`}
                    >
                      <Disc3 className="size-3" strokeWidth={2} aria-hidden="true" />
                      <span>Vinyl</span>
                    </button>
                    <button
                      type="button"
                      onClick={player.toggleRain}
                      aria-pressed={rainOn}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] transition-colors ${
                        rainOn
                          ? "border-green/40 bg-green/12 text-green-bright"
                          : "border-white/[0.1] bg-white/[0.02] text-ink-dim hover:text-ink-muted"
                      }`}
                    >
                      <CloudRain className="size-3" strokeWidth={2} aria-hidden="true" />
                      <span>Rain</span>
                    </button>
                    <button
                      type="button"
                      onClick={player.toggleBeats}
                      aria-pressed={beatsOn}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] transition-colors ${
                        beatsOn
                          ? "border-green/40 bg-green/12 text-green-bright"
                          : "border-white/[0.1] bg-white/[0.02] text-ink-dim hover:text-ink-muted"
                      }`}
                    >
                      <Drum className="size-3" strokeWidth={2} aria-hidden="true" />
                      <span>Beats</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Right column: Scrollable hymn library with mini scene thumbnails */}
          <aside className="flex min-h-0 flex-col border-t border-white/[0.07] bg-black/22 md:col-span-5 md:border-t-0 md:border-l">
            <div className="flex shrink-0 items-center justify-between border-b border-white/[0.06] px-4 py-3 font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
              <span>Library · {tracks.length} tracks</span>
              <span>{totalSynthMins > 0 ? `~${totalSynthMins} min loop` : "Audio"}</span>
            </div>

            <div className="no-scrollbar max-h-[260px] space-y-1 overflow-y-auto p-2.5 md:max-h-none md:flex-1">
              {tracks.map((track, idx) => {
                const active = idx === trackIndex;
                const durationLabel =
                  track.kind === "synth" ? `~${formatTime(estimateSynthDurationSec(track))}` : "MP3";
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => player.playTrack(idx)}
                    className={`group/row flex w-full cursor-pointer items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${
                      active
                        ? "border-green/30 bg-green/[0.09] text-ink"
                        : "border-transparent hover:bg-white/[0.045]"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-14 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#060c09]">
                      <LofiSceneArt scene={track.scene} playing={active && isPlaying} />
                      {active && isPlaying ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                          <EqBars playing />
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover/row:bg-black/40">
                          <Play
                            className="size-3.5 text-ink opacity-0 transition-opacity group-hover/row:opacity-100"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`truncate text-[12.5px] font-medium ${
                          active ? "text-green-bright" : "text-ink"
                        }`}
                      >
                        {track.title}
                      </div>
                      <div className="truncate font-mono text-[9.5px] text-ink-dim">
                        {track.note ?? track.artist}
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-[10px] text-ink-dim tabular-nums">
                      {durationLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 border-t border-white/[0.06] px-4 py-2.5 text-center font-mono text-[9.5px] text-ink-dim/75">
              Drop MP3s in <code className="text-green/80">public/audio/</code> · Minimize to keep playing
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
