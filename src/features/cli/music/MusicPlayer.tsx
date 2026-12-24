import { useEffect, useRef, useState } from "react";
import {
  BookmarkPlus,
  Check,
  CloudRain,
  Disc3,
  Drum,
  Guitar,
  Link2,
  Maximize2,
  Minimize2,
  Minus,
  Music2,
  Pause,
  Play,
  Radio,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X
} from "lucide-react";
import {
  DRUM_PRESETS,
  estimateSynthDurationSec,
  type DrumLane,
  type LofiSceneId,
  type StationMixer
} from "../../../data/musicLibrary";
import { copyTextToClipboard } from "../../../utils/clipboard";
import { LofiSceneArt } from "./LofiSceneArt";
import type { LofiPlayerController } from "./useLofiPlayer";

interface MusicPlayerProps {
  player: LofiPlayerController;
  isMinimized?: boolean;
  onMinimize: () => void;
  onClose: () => void;
}

type StudioTab = "studio" | "beats" | "stations";
type LoopFilter = "all" | "hymn" | "ambient" | "file";

const SCENE_OPTIONS: Array<{ id: LofiSceneId; label: string }> = [
  { id: "desk", label: "Desk" },
  { id: "rain_window", label: "Rain" },
  { id: "night_campus", label: "Night" },
  { id: "guitar_corner", label: "Guitar" }
];

const SCENE_LABELS: Record<LofiSceneId, string> = {
  desk: "Study Desk",
  rain_window: "Rainy Window",
  night_campus: "Night Sky",
  guitar_corner: "Guitar Corner"
};

const MIXER_CHANNELS: Array<{
  key: keyof StationMixer;
  label: string;
  hint: string;
  icon: typeof Music2;
  restoreValue: number;
}> = [
  { key: "keys", label: "Keys", hint: "Warm Rhodes chords", icon: Music2, restoreValue: 0.72 },
  { key: "melody", label: "Melody", hint: "Lead hymn / motif", icon: Sparkles, restoreValue: 0.65 },
  { key: "bass", label: "Bass", hint: "Soft sub root", icon: Waves, restoreValue: 0.68 },
  { key: "guitar", label: "Guitar", hint: "Soft nylon acoustic", icon: Guitar, restoreValue: 0.18 },
  { key: "drums", label: "Drums", hint: "Kick, snare & hats", icon: Drum, restoreValue: 0.72 },
  { key: "vinyl", label: "Vinyl", hint: "Dusty record crackle", icon: Disc3, restoreValue: 0.42 },
  { key: "rain", label: "Rain", hint: "Window rain noise", icon: CloudRain, restoreValue: 0.48 },
  { key: "wind", label: "Wind", hint: "Evening breeze", icon: Wind, restoreValue: 0.34 }
];

const DRUM_LANES: Array<{
  id: DrumLane;
  label: string;
  activeClass: string;
}> = [
  {
    id: "kick",
    label: "Kick",
    activeClass: "border-green/70 bg-green/75 text-bg shadow-[0_0_12px_rgba(139,255,0,0.28)]"
  },
  {
    id: "snare",
    label: "Snare",
    activeClass: "border-warning/75 bg-warning/80 text-bg shadow-[0_0_12px_rgba(244,201,107,0.26)]"
  },
  {
    id: "hat",
    label: "Hat",
    activeClass: "border-green-bright/65 bg-green-bright/55 text-bg"
  }
];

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
  const [activeTab, setActiveTab] = useState<StudioTab>("studio");
  const [loopFilter, setLoopFilter] = useState<LoopFilter>("all");
  const [savedFlash, setSavedFlash] = useState(false);
  const [shareFlash, setShareFlash] = useState<"idle" | "copied" | "error">("idle");
  const feedbackTimerRef = useRef<number | null>(null);

  const {
    tracks,
    trackIndex,
    currentTrack,
    activeScene,
    stationName,
    stationLabel,
    activeStationId,
    isPlaying,
    volume,
    muted,
    repeat,
    shuffle,
    mixer,
    feel,
    drums,
    stepInBar,
    savedStations,
    synthProgress,
    fileTime,
    fileError
  } = player;
  const effectiveVolume = muted ? 0 : volume;
  const hasFileTracks = tracks.some((t) => t.kind === "file");

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isMinimized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select")) return;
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

  const handleSave = () => {
    player.saveCurrentStation();
    setSavedFlash(true);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const handleShare = async () => {
    const url = player.getShareUrl();
    const ok = await copyTextToClipboard(url);
    setShareFlash(ok ? "copied" : "error");
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setShareFlash("idle"), 2000);
  };

  const synthTotalSec =
    currentTrack.kind === "synth" ? estimateSynthDurationSec(currentTrack, feel.bpm) : 0;
  const synthPct =
    synthProgress.total > 0 ? Math.round((synthProgress.step / synthProgress.total) * 100) : 0;
  const synthElapsedSec =
    synthProgress.total > 0 && isPlaying
      ? Math.round((synthProgress.step / synthProgress.total) * synthTotalSec)
      : 0;

  const filteredTracks = tracks
    .map((track, idx) => ({ track, idx }))
    .filter(({ track }) => {
      if (loopFilter === "all") return true;
      if (loopFilter === "file") return track.kind === "file";
      if (track.kind !== "synth") return false;
      return (track.category ?? "hymn") === loopFilter;
    });

  return (
    <div
      className={
        isMinimized
          ? "hidden"
          : `fixed inset-0 z-[125] flex items-center justify-center bg-black/62 backdrop-blur-md ${
              isMaximized ? "p-0" : "p-0 sm:p-4 lg:p-6"
            }`
      }
      onMouseDown={(e) => {
        if (!isMaximized && e.target === e.currentTarget) onMinimize();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="iKG OS Lo-Fi Station Studio"
        className={`animate-mac-open relative flex w-full flex-col overflow-hidden bg-[#080f0b]/96 font-sans text-ink backdrop-blur-2xl backdrop-saturate-150 transition-[max-width,height,border-radius] duration-250 ease-out motion-reduce:animate-none motion-reduce:transition-none ${
          isMaximized
            ? "h-dvh max-w-none rounded-none border-none shadow-none"
            : "h-dvh rounded-none border-none shadow-none sm:h-auto sm:max-h-[calc(100dvh-32px)] sm:max-w-[780px] sm:rounded-[22px] sm:border sm:border-white/[0.14] sm:shadow-[0_32px_90px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)] lg:h-[min(calc(100dvh-48px),680px)] lg:max-w-[960px]"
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
              aria-label="Close Lo-Fi Studio and stop playback"
              title="Close"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#e0443e]/80 bg-gradient-to-b from-[#ff7168] to-[#ff5f57]">
                <X
                  className="traffic-light-glyph size-2 text-[#4c0002] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={onMinimize}
              aria-label="Minimize Lo-Fi Studio (keeps playing)"
              title="Minimize (keeps looping)"
              className="flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#d89e24]/80 bg-gradient-to-b from-[#ffcc4d] to-[#febc2e]">
                <Minus
                  className="traffic-light-glyph size-2 text-[#6b4100] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsMaximized((prev) => !prev)}
              aria-label={isMaximized ? "Restore Lo-Fi Studio window" : "Maximize Lo-Fi Studio window"}
              aria-pressed={isMaximized}
              title={isMaximized ? "Restore" : "Maximize"}
              className="hidden size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-green-bright sm:flex"
            >
              <span className="flex size-3 items-center justify-center rounded-full border border-[#1aab29]/80 bg-gradient-to-b from-[#3ad951] to-[#28c840]">
                {isMaximized ? (
                  <Minimize2
                    className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                ) : (
                  <Maximize2
                    className="traffic-light-glyph size-[7px] text-[#004d0c] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </span>
            </button>
            <span className="ml-1.5 flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-ink/90">
              <Radio className="size-3.5 shrink-0 text-green" strokeWidth={2} aria-hidden="true" />
              <span className="truncate sm:hidden">Lo-Fi Studio</span>
              <span className="hidden truncate sm:inline">Lo-Fi Station Studio</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] text-ink-dim uppercase">
            <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 tabular-nums">
              {feel.bpm} BPM
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                isPlaying
                  ? "border-green/35 bg-green/10 text-green-bright"
                  : "border-white/[0.1] bg-white/[0.04] text-ink-dim"
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  isPlaying ? "bg-green shadow-[0_0_8px_rgba(139,255,0,0.95)]" : "bg-ink-dim/60"
                }`}
                aria-hidden="true"
              />
              <span>{isPlaying ? "On Air" : "Ready"}</span>
            </span>
          </div>
        </header>

        {/* Responsive studio shell:
            - Phone (<sm): compact pinned player header + full-screen scrollable tabs
            - Tablet/iPad portrait (sm..md): horizontal hero deck + full-width tab workspace
            - Desktop/iPad landscape (lg+): classic 2-column side-by-side studio */}
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-hidden lg:grid lg:grid-cols-12 ${
            isMaximized ? "mx-auto w-full max-w-[1180px]" : ""
          }`}
        >
          {/* Player Deck (compact row on mobile, horizontal split on tablet, left column on desktop) */}
          <section className="shrink-0 border-b border-white/[0.07] bg-black/15 p-3 sm:p-4 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:bg-transparent lg:p-5">
            <div className="flex flex-row items-stretch gap-3 sm:gap-4 lg:flex-col lg:gap-3">
              {/* Live animated scene */}
              <div className="flex w-[104px] shrink-0 flex-col gap-1.5 sm:w-[216px] md:w-[248px] lg:w-full lg:gap-2.5">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.14] bg-[#060c09] shadow-[0_14px_34px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)] sm:rounded-2xl">
                  <LofiSceneArt scene={activeScene} playing={isPlaying} />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050a07]/75 via-transparent to-[#050a07]/20"
                    aria-hidden="true"
                  />
                  <span className="absolute top-2 left-2 hidden rounded-full border border-white/[0.15] bg-black/50 px-2 py-0.5 font-mono text-[9px] tracking-[0.06em] text-ink/90 backdrop-blur-md sm:inline">
                    {SCENE_LABELS[activeScene]}
                  </span>
                  <div className="absolute right-1.5 bottom-1.5 flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-black/55 px-1.5 py-0.5 backdrop-blur-md sm:right-2.5 sm:bottom-2.5 sm:gap-2 sm:px-2.5 sm:py-1">
                    <EqBars playing={isPlaying} size="sm" />
                    <span className="hidden font-mono text-[9.5px] text-ink/85 tabular-nums sm:inline">
                      {currentTrack.kind === "synth" ? `${feel.bpm} BPM` : "MP3"}
                    </span>
                  </div>
                </div>

                {/* Scene pills (tablet + desktop; shown inside Mixer tab on small phones) */}
                <div className="hidden grid-cols-4 gap-1 sm:grid lg:gap-1.5" role="group" aria-label="Choose cover scene">
                  {SCENE_OPTIONS.map((opt) => {
                    const selected = activeScene === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => player.setScene(opt.id)}
                        aria-pressed={selected}
                        className={`h-6.5 cursor-pointer rounded-lg border font-mono text-[9.5px] transition-colors lg:h-7 lg:text-[10px] ${
                          selected
                            ? "border-green/45 bg-green/12 text-green-bright"
                            : "border-white/[0.08] bg-white/[0.03] text-ink-dim hover:border-white/[0.18] hover:text-ink"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Station name + loop caption + progress + inline mobile controls */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 lg:gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="relative min-w-0 flex-1">
                      <label className="sr-only" htmlFor="lofi-station-name">
                        Station name
                      </label>
                      <input
                        id="lofi-station-name"
                        type="text"
                        maxLength={36}
                        value={stationName}
                        onChange={(e) => player.setStationName(e.target.value)}
                        placeholder="Name your station…"
                        className={`w-full rounded-lg border border-white/[0.1] bg-white/[0.035] py-1 pl-2.5 font-display text-[13.5px] font-semibold text-ink placeholder:text-ink-dim/60 focus:border-green/45 focus:outline-none sm:rounded-xl sm:py-1.5 sm:pl-3 sm:text-[15px] ${
                          activeStationId === null ? "pr-14 sm:pr-16" : "pr-2.5 sm:pr-3"
                        }`}
                      />
                      {activeStationId === null && (
                        <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-full border border-warning/35 bg-warning/10 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.06em] text-warning uppercase sm:right-2.5 sm:text-[8.5px]">
                          Edited
                        </span>
                      )}
                    </div>

                    {/* Quick compact play/pause on phone (<sm) right beside name */}
                    <button
                      type="button"
                      onClick={player.togglePlay}
                      aria-label={isPlaying ? "Pause station" : "Play station"}
                      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_16px_rgba(139,255,0,0.3)] sm:hidden"
                    >
                      {isPlaying ? (
                        <Pause className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-0.5 text-[10.5px] sm:text-[11px]">
                    <span className="truncate text-ink-muted">
                      Loop: <span className="text-ink/90">{currentTrack.title}</span>
                    </span>
                    {currentTrack.note && (
                      <span className="hidden shrink-0 font-mono text-[9.5px] text-green/85 sm:inline">
                        {currentTrack.note}
                      </span>
                    )}
                  </div>
                </div>

                {fileError && (
                  <div className="rounded-xl border border-error/35 bg-error/10 px-2.5 py-1.5 text-[10.5px] text-error">
                    {fileError}
                  </div>
                )}

                {/* Progress / seek bar */}
                <div>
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
                      <div className="mt-1 flex justify-between font-mono text-[9px] text-ink-dim tabular-nums sm:text-[9.5px]">
                        <span>{formatTime(fileTime.current)}</span>
                        <span>{formatTime(fileTime.duration)}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.1]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-green to-green-bright transition-[width] duration-300 ease-linear"
                          style={{ width: `${isPlaying ? synthPct : 0}%` }}
                        />
                      </div>
                      <div className="mt-1 flex justify-between font-mono text-[9px] text-ink-dim tabular-nums sm:text-[9.5px]">
                        <span>{formatTime(synthElapsedSec)}</span>
                        <span>
                          {isPlaying
                            ? `Bar ${synthProgress.step}/${synthProgress.total}`
                            : `${currentTrack.steps.length}-bar loop`}
                        </span>
                        <span>~{formatTime(synthTotalSec)}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Tablet-only transport + Save/Share inline row */}
                <div className="hidden items-center justify-between gap-2 sm:flex lg:hidden">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={player.toggleShuffle}
                      aria-pressed={shuffle}
                      aria-label="Toggle shuffle"
                      className={`flex size-7.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                        shuffle ? "bg-green/12 text-green-bright" : "text-ink-dim hover:text-ink"
                      }`}
                    >
                      <Shuffle className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={player.goPrev}
                      aria-label="Previous loop"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink hover:border-green/45 hover:text-green-bright"
                    >
                      <SkipBack className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={player.togglePlay}
                      aria-label={isPlaying ? "Pause station" : "Play station"}
                      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_20px_rgba(139,255,0,0.32)] hover:bg-green-bright"
                    >
                      {isPlaying ? (
                        <Pause className="size-4.5" strokeWidth={2.4} aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 size-4.5" strokeWidth={2.4} aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={player.goNext}
                      aria-label="Next loop"
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink hover:border-green/45 hover:text-green-bright"
                    >
                      <SkipForward className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={player.toggleRepeat}
                      aria-pressed={repeat}
                      aria-label="Toggle repeat"
                      className={`flex size-7.5 cursor-pointer items-center justify-center rounded-full transition-colors ${
                        repeat ? "bg-green/12 text-green-bright" : "text-ink-dim hover:text-ink"
                      }`}
                    >
                      <Repeat className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSave}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 font-mono text-[10px] transition-colors ${
                        savedFlash
                          ? "border-green/50 bg-green/15 text-green-bright"
                          : "border-white/[0.12] bg-white/[0.04] text-ink hover:border-green/45 hover:text-green-bright"
                      }`}
                    >
                      {savedFlash ? (
                        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <BookmarkPlus className="size-3.5" strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>{savedFlash ? "Saved" : "Save"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      aria-label={`Copy shareable link for ${stationLabel}`}
                      title={`Copy shareable link for ${stationLabel}`}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl border px-2.5 font-mono text-[10px] transition-colors ${
                        shareFlash === "copied"
                          ? "border-green/50 bg-green/15 text-green-bright"
                          : shareFlash === "error"
                            ? "border-error/45 bg-error/10 text-error"
                            : "border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/45 hover:text-green-bright"
                      }`}
                    >
                      {shareFlash === "copied" ? (
                        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        <Link2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                      )}
                      <span>{shareFlash === "copied" ? "Copied" : "Share"}</span>
                    </button>
                  </div>
                </div>

                {/* Tablet-only master volume strip */}
                <div className="hidden items-center gap-2 sm:flex lg:hidden">
                  <button
                    type="button"
                    onClick={player.toggleMute}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="cursor-pointer text-ink-muted hover:text-green-bright"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Volume2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={effectiveVolume}
                    onChange={(e) => player.setVolume(Number(e.target.value))}
                    aria-label="Master volume"
                    className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.14] accent-green"
                  />
                  <span className="w-8 text-right font-mono text-[9.5px] text-ink-dim tabular-nums">
                    {Math.round(effectiveVolume * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile quick strip: Prev/Next + Mute + Save/Share */}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2 sm:hidden">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={player.goPrev}
                  aria-label="Previous loop"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-ink-muted"
                >
                  <SkipBack className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.goNext}
                  aria-label="Next loop"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-ink-muted"
                >
                  <SkipForward className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-ink-muted"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Volume2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSave}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 font-mono text-[10px] ${
                    savedFlash
                      ? "border-green/50 bg-green/15 text-green-bright"
                      : "border-white/[0.1] bg-white/[0.04] text-ink"
                  }`}
                >
                  {savedFlash ? (
                    <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <BookmarkPlus className="size-3" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{savedFlash ? "Saved" : "Save"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label={`Copy shareable link for ${stationLabel}`}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border px-2.5 font-mono text-[10px] ${
                    shareFlash === "copied"
                      ? "border-green/50 bg-green/15 text-green-bright"
                      : shareFlash === "error"
                        ? "border-error/45 bg-error/10 text-error"
                        : "border-white/[0.1] bg-white/[0.04] text-ink-muted"
                  }`}
                >
                  {shareFlash === "copied" ? (
                    <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <Link2 className="size-3" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{shareFlash === "copied" ? "Copied" : "Share"}</span>
                </button>
              </div>
            </div>

            {/* Desktop-only full bottom transport, volume & Save/Share */}
            <div className="hidden space-y-3 lg:block">
              <div className="flex items-center justify-center gap-3">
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
                  aria-label="Previous loop"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
                >
                  <SkipBack className="size-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.togglePlay}
                  aria-label={isPlaying ? "Pause station" : "Play station"}
                  className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-green text-bg shadow-[0_0_24px_rgba(139,255,0,0.34)] transition-transform duration-150 hover:scale-[1.04] hover:bg-green-bright active:scale-[0.98]"
                >
                  {isPlaying ? (
                    <Pause className="size-5" strokeWidth={2.4} aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 size-5" strokeWidth={2.4} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={player.goNext}
                  aria-label="Next loop"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] text-ink transition-colors hover:border-green/45 hover:text-green-bright"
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

              <div className="flex items-center gap-2 border-t border-white/[0.07] pt-2.5">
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
                  aria-label="Master volume"
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.14] accent-green"
                />
                <span className="w-8 text-right font-mono text-[10px] text-ink-dim tabular-nums">
                  {Math.round(effectiveVolume * 100)}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border font-mono text-[10.5px] transition-colors ${
                    savedFlash
                      ? "border-green/50 bg-green/15 text-green-bright"
                      : "border-white/[0.12] bg-white/[0.04] text-ink hover:border-green/45 hover:text-green-bright"
                  }`}
                >
                  {savedFlash ? (
                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <BookmarkPlus className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{savedFlash ? "Saved!" : "Save Station"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  title={`Copy shareable link for ${stationLabel}`}
                  className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border font-mono text-[10.5px] transition-colors ${
                    shareFlash === "copied"
                      ? "border-green/50 bg-green/15 text-green-bright"
                      : shareFlash === "error"
                        ? "border-error/45 bg-error/10 text-error"
                        : "border-white/[0.12] bg-white/[0.04] text-ink-muted hover:border-green/45 hover:text-green-bright"
                  }`}
                >
                  {shareFlash === "copied" ? (
                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <Link2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>
                    {shareFlash === "copied"
                      ? "Link Copied"
                      : shareFlash === "error"
                        ? "Copy Failed"
                        : "Share Link"}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Workspace Panel: Full width on mobile & tablet, right column on desktop */}
          <aside className="flex min-h-0 flex-1 flex-col bg-black/20 lg:col-span-7">
            {/* Segmented tab bar */}
            <div className="flex shrink-0 items-center gap-1 border-b border-white/[0.07] p-2 sm:p-2.5">
              {(
                [
                  { id: "studio", short: "Mixer", full: "Studio Mixer", icon: SlidersHorizontal },
                  { id: "beats", short: "Beats", full: "Beat Grid", icon: Drum },
                  { id: "stations", short: "Stations", full: "Stations & Loops", icon: Radio }
                ] as const
              ).map(({ id, short, full, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-pressed={active}
                    className={`inline-flex h-8.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 font-mono text-[10.5px] transition-colors sm:h-8 ${
                      active
                        ? "border-green/40 bg-green/12 text-green-bright"
                        : "border-transparent text-ink-dim hover:bg-white/[0.04] hover:text-ink"
                    }`}
                  >
                    <Icon className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span className="truncate sm:hidden">{short}</span>
                    <span className="hidden truncate sm:inline">{full}</span>
                  </button>
                );
              })}
            </div>

            {/* Active tab panel */}
            <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-4 lg:p-5">
              {activeTab === "studio" && (
                <>
                  {/* Phone-only scene switcher & master volume */}
                  <div className="space-y-2.5 sm:hidden">
                    <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Choose cover scene">
                      {SCENE_OPTIONS.map((opt) => {
                        const selected = activeScene === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => player.setScene(opt.id)}
                            aria-pressed={selected}
                            className={`h-8 cursor-pointer rounded-lg border font-mono text-[10px] transition-colors ${
                              selected
                                ? "border-green/45 bg-green/12 text-green-bright"
                                : "border-white/[0.08] bg-white/[0.03] text-ink-dim"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
                      <span className="font-mono text-[10px] text-ink-muted">Master</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={effectiveVolume}
                        onChange={(e) => player.setVolume(Number(e.target.value))}
                        aria-label="Master volume"
                        className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.14] accent-green"
                      />
                      <span className="w-8 text-right font-mono text-[10px] text-green-bright tabular-nums">
                        {Math.round(effectiveVolume * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Layer Mixer: 1-col mobile, spacious 2-col on tablet (uses full width!), 1-col on desktop */}
                  <div>
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                      <span>Layer Mixer</span>
                      <span>Tap label to mute</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-3 lg:grid-cols-1 lg:gap-2.5">
                      {MIXER_CHANNELS.map(({ key, label, hint, icon: Icon, restoreValue }) => {
                        const val = mixer[key];
                        const isMuted = val <= 0.01;
                        return (
                          <div key={key} className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                player.setMixerChannel(key, isMuted ? restoreValue : 0)
                              }
                              title={isMuted ? `Enable ${label}` : `Mute ${label}`}
                              className={`flex w-[84px] shrink-0 cursor-pointer items-center gap-1.5 text-left transition-colors ${
                                isMuted
                                  ? "text-ink-dim/55 line-through hover:text-ink-muted"
                                  : "text-ink hover:text-green-bright"
                              }`}
                            >
                              <Icon
                                className={`size-3.5 shrink-0 ${isMuted ? "text-ink-dim/50" : "text-green"}`}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span className="text-[12px] font-medium">{label}</span>
                            </button>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.02}
                              value={val}
                              onChange={(e) =>
                                player.setMixerChannel(key, Number(e.target.value))
                              }
                              aria-label={`${label} — ${hint}`}
                              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                            />
                            <span className="w-9 text-right font-mono text-[10px] text-ink-dim tabular-nums">
                              {Math.round(val * 100)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tape & Feel */}
                  <div>
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                      <span>Tape &amp; Feel</span>
                      <span>Live engine</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:grid-cols-2">
                      <label className="block space-y-1.5">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="text-ink-muted">Tempo</span>
                          <span className="text-green-bright tabular-nums">{feel.bpm} BPM</span>
                        </div>
                        <input
                          type="range"
                          min={50}
                          max={86}
                          step={1}
                          value={feel.bpm}
                          onChange={(e) => player.setFeelParam("bpm", Number(e.target.value))}
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="text-ink-muted">Tape Warmth</span>
                          <span className="text-green-bright tabular-nums">{feel.filterHz} Hz</span>
                        </div>
                        <input
                          type="range"
                          min={380}
                          max={2600}
                          step={20}
                          value={feel.filterHz}
                          onChange={(e) =>
                            player.setFeelParam("filterHz", Number(e.target.value))
                          }
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="text-ink-muted">Groove Swing</span>
                          <span className="text-green-bright tabular-nums">
                            {Math.round(feel.swing * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={0.45}
                          step={0.01}
                          value={feel.swing}
                          onChange={(e) => player.setFeelParam("swing", Number(e.target.value))}
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <div className="flex justify-between font-mono text-[10.5px]">
                          <span className="text-ink-muted">Tape Wobble</span>
                          <span className="text-green-bright tabular-nums">
                            {Math.round(feel.wobble * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.02}
                          value={feel.wobble}
                          onChange={(e) => player.setFeelParam("wobble", Number(e.target.value))}
                          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Quick Beat Presets */}
                  <div>
                    <div className="mb-2 font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                      Quick Groove Presets
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DRUM_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => player.applyDrumPreset(preset.id)}
                          className="cursor-pointer rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-[10.5px] text-ink-muted transition-colors hover:border-green/45 hover:bg-green/10 hover:text-green-bright"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "beats" && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                        16-Step Drum Loop
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-ink-dim/80">
                        Works on any station or chord loop — tap pads to preview &amp; edit live.
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={player.randomizeDrums}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 font-mono text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:text-green-bright"
                      >
                        <Sparkles className="size-3" strokeWidth={2} aria-hidden="true" />
                        <span>Random Groove</span>
                      </button>
                      <button
                        type="button"
                        onClick={player.clearDrums}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 font-mono text-[10px] text-ink-dim transition-colors hover:border-error/45 hover:text-error"
                      >
                        <Trash2 className="size-3" strokeWidth={2} aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    </div>
                  </div>

                  {/* Mobile (<sm): clean 2 rows of 8 pads (zero horizontal scrolling!) */}
                  <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 sm:hidden">
                    {([0, 8] as const).map((offset) => (
                      <div key={offset} className="space-y-2">
                        <div className="grid grid-cols-[44px_repeat(8,minmax(0,1fr))] items-center gap-1 font-mono text-[9px] text-ink-dim/70 tabular-nums">
                          <span className="text-[8.5px] tracking-[0.06em] text-ink-dim uppercase">
                            {offset === 0 ? "1–2" : "3–4"}
                          </span>
                          {Array.from({ length: 8 }, (_, j) => {
                            const i = offset + j;
                            const activeCol = isPlaying && stepInBar === i;
                            return (
                              <span
                                key={i}
                                className={`text-center ${
                                  activeCol
                                    ? "font-semibold text-green-bright"
                                    : i % 4 === 0
                                      ? "text-ink-muted"
                                      : ""
                                }`}
                              >
                                {i % 4 === 0 ? i / 4 + 1 : "·"}
                              </span>
                            );
                          })}
                        </div>
                        {DRUM_LANES.map((lane) => (
                          <div
                            key={`${offset}-${lane.id}`}
                            className="grid grid-cols-[44px_repeat(8,minmax(0,1fr))] items-center gap-1"
                          >
                            <span className="truncate font-mono text-[10px] font-medium text-ink-muted">
                              {lane.label}
                            </span>
                            {drums[lane.id].slice(offset, offset + 8).map((on, j) => {
                              const i = offset + j;
                              const isHead = isPlaying && stepInBar === i;
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => player.toggleDrumStep(lane.id, i)}
                                  aria-pressed={on}
                                  aria-label={`${lane.label} step ${i + 1}`}
                                  className={`h-8 cursor-pointer rounded-[6px] border transition-all duration-100 ${
                                    j === 4 ? "ml-0.5" : ""
                                  } ${
                                    on
                                      ? lane.activeClass
                                      : i % 4 === 0
                                        ? "border-white/[0.12] bg-white/[0.06]"
                                        : "border-white/[0.07] bg-white/[0.025]"
                                  } ${
                                    isHead
                                      ? "ring-2 ring-green-bright/80 ring-offset-1 ring-offset-[#080f0b]"
                                      : ""
                                  }`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Tablet & Desktop (sm+): full 16-column horizontal grid (fits cleanly with zero overflow!) */}
                  <div className="hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 sm:block">
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-[50px_repeat(16,minmax(0,1fr))] items-center gap-1 font-mono text-[9px] text-ink-dim/70 tabular-nums">
                        <span />
                        {Array.from({ length: 16 }, (_, i) => {
                          const activeCol = isPlaying && stepInBar === i;
                          return (
                            <span
                              key={i}
                              className={`text-center ${
                                activeCol
                                  ? "font-semibold text-green-bright"
                                  : i % 4 === 0
                                    ? "text-ink-muted"
                                    : ""
                              }`}
                            >
                              {i % 4 === 0 ? i / 4 + 1 : "·"}
                            </span>
                          );
                        })}
                      </div>

                      {DRUM_LANES.map((lane) => (
                        <div
                          key={lane.id}
                          className="grid grid-cols-[50px_repeat(16,minmax(0,1fr))] items-center gap-1"
                        >
                          <span className="truncate font-mono text-[10.5px] font-medium text-ink-muted">
                            {lane.label}
                          </span>
                          {drums[lane.id].map((on, i) => {
                            const isHead = isPlaying && stepInBar === i;
                            const beatDivider = i > 0 && i % 4 === 0;
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() => player.toggleDrumStep(lane.id, i)}
                                aria-pressed={on}
                                aria-label={`${lane.label} step ${i + 1}`}
                                className={`h-9 cursor-pointer rounded-[6px] border transition-all duration-100 lg:h-8 ${
                                  beatDivider ? "ml-0.5" : ""
                                } ${
                                  on
                                    ? lane.activeClass
                                    : i % 4 === 0
                                      ? "border-white/[0.12] bg-white/[0.06] hover:border-white/[0.25]"
                                      : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.2]"
                                } ${
                                  isHead
                                    ? "ring-2 ring-green-bright/80 ring-offset-1 ring-offset-[#080f0b]"
                                    : ""
                                }`}
                              />
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Presets & quick groove sliders */}
                  <div className="flex flex-wrap gap-1.5">
                    {DRUM_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => player.applyDrumPreset(preset.id)}
                        className="cursor-pointer rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-ink-muted transition-colors hover:border-green/45 hover:bg-green/10 hover:text-green-bright"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-[10.5px]">
                        <span className="text-ink-muted">Drums Level</span>
                        <span className="text-green-bright tabular-nums">
                          {Math.round(mixer.drums * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.02}
                        value={mixer.drums}
                        onChange={(e) =>
                          player.setMixerChannel("drums", Number(e.target.value))
                        }
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex justify-between font-mono text-[10.5px]">
                        <span className="text-ink-muted">Swing</span>
                        <span className="text-green-bright tabular-nums">
                          {Math.round(feel.swing * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={0.45}
                        step={0.01}
                        value={feel.swing}
                        onChange={(e) => player.setFeelParam("swing", Number(e.target.value))}
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/[0.12] accent-green"
                      />
                    </label>
                  </div>
                </>
              )}

              {activeTab === "stations" && (
                <>
                  {/* Saved & Starter Stations */}
                  <div>
                    <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                      <span>Saved Stations</span>
                      <span>{savedStations.length} presets</span>
                    </div>
                    <p className="mb-2 text-[10.5px] text-ink-dim/80">
                      Starter stations are editable templates — load any preset or loop, remix it, then click <span className="text-ink-muted">Save Station</span>.
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-2">
                      {savedStations.map((station) => {
                        const active = activeStationId === station.id;
                        return (
                          <div
                            key={station.id}
                            className={`flex items-center gap-2 rounded-xl border p-2 transition-colors ${
                              active
                                ? "border-green/35 bg-green/[0.09]"
                                : "border-white/[0.08] bg-white/[0.025] hover:border-white/[0.16]"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => player.loadStation(station, true)}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                            >
                              <div className="relative aspect-[16/10] w-12 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#060c09]">
                                <LofiSceneArt
                                  scene={station.scene}
                                  playing={active && isPlaying}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div
                                  className={`truncate text-[12px] font-medium ${
                                    active ? "text-green-bright" : "text-ink"
                                  }`}
                                >
                                  {station.name}
                                </div>
                                <div className="truncate font-mono text-[9.5px] text-ink-dim tabular-nums">
                                  {station.builtIn ? "Starter" : "Custom"} · {station.feel.bpm} BPM
                                </div>
                              </div>
                            </button>
                            {!station.builtIn && (
                              <button
                                type="button"
                                onClick={() => player.deleteStation(station.id)}
                                aria-label={`Delete ${station.name}`}
                                title="Delete saved station"
                                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-dim transition-colors hover:bg-error/15 hover:text-error"
                              >
                                <Trash2 className="size-3.5" strokeWidth={2} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chord loops & MP3 tracks */}
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.12em] text-ink-dim uppercase">
                        Chord Loops · {filteredTracks.length}
                      </span>
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: "all", label: "All" },
                            { id: "hymn", label: "Hymns" },
                            { id: "ambient", label: "Ambient" },
                            ...(hasFileTracks ? [{ id: "file" as const, label: "MP3" }] : [])
                          ] as Array<{ id: LoopFilter; label: string }>
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setLoopFilter(f.id)}
                            className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[9.5px] transition-colors ${
                              loopFilter === f.id
                                ? "border-green/40 bg-green/12 text-green-bright"
                                : "border-white/[0.08] text-ink-dim hover:text-ink"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1">
                      {filteredTracks.map(({ track, idx }) => {
                        const active = idx === trackIndex;
                        const durationLabel =
                          track.kind === "synth"
                            ? `~${formatTime(estimateSynthDurationSec(track, feel.bpm))}`
                            : "MP3";
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => player.playTrack(idx, false)}
                            className={`group/row flex w-full cursor-pointer items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${
                              active
                                ? "border-green/30 bg-green/[0.09] text-ink"
                                : "border-transparent hover:bg-white/[0.045]"
                            }`}
                          >
                            <div className="relative aspect-[16/10] w-13 shrink-0 overflow-hidden rounded-lg border border-white/[0.1] bg-[#060c09]">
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

                            <span className="shrink-0 font-mono text-[9.5px] text-ink-dim tabular-nums">
                              {durationLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
