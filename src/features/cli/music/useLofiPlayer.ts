import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_FEEL,
  DEFAULT_MIXER,
  DRUM_PRESETS,
  MUSIC_PLAYLIST,
  STARTER_STATIONS,
  cloneDrumPattern,
  type DrumLane,
  type DrumPattern,
  type LofiSceneId,
  type MusicTrack,
  type SavedStation,
  type StationFeel,
  type StationMixer
} from "../../../data/musicLibrary";
import { createId } from "../../../utils/id";
import { LofiSynthEngine } from "./lofiEngine";

const STATIONS_STORAGE_KEY = "ikg_os_lofi_stations_v1";
const VALID_SCENES: LofiSceneId[] = ["desk", "rain_window", "night_campus", "guitar_corner"];

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0));
}

function clampRange(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(val) ? val : min));
}

function isValidDrumRow(row: unknown): row is boolean[] {
  return Array.isArray(row) && row.length === 16 && row.every((x) => typeof x === "boolean");
}

function sanitizeStation(raw: unknown): SavedStation | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.name !== "string" || !obj.name.trim()) return null;
  const trackId =
    typeof obj.trackId === "string" && MUSIC_PLAYLIST.some((t) => t.id === obj.trackId)
      ? obj.trackId
      : MUSIC_PLAYLIST[0].id;
  const scene = VALID_SCENES.includes(obj.scene as LofiSceneId)
    ? (obj.scene as LofiSceneId)
    : "desk";

  const m = (obj.mixer ?? {}) as Record<string, unknown>;
  const mixer: StationMixer = {
    keys: clamp01(Number(m.keys ?? DEFAULT_MIXER.keys)),
    melody: clamp01(Number(m.melody ?? DEFAULT_MIXER.melody)),
    bass: clamp01(Number(m.bass ?? DEFAULT_MIXER.bass)),
    guitar: clamp01(Number(m.guitar ?? DEFAULT_MIXER.guitar)),
    drums: clamp01(Number(m.drums ?? DEFAULT_MIXER.drums)),
    vinyl: clamp01(Number(m.vinyl ?? DEFAULT_MIXER.vinyl)),
    rain: clamp01(Number(m.rain ?? DEFAULT_MIXER.rain)),
    wind: clamp01(Number(m.wind ?? DEFAULT_MIXER.wind))
  };

  const f = (obj.feel ?? {}) as Record<string, unknown>;
  const feel: StationFeel = {
    bpm: Math.round(clampRange(Number(f.bpm ?? DEFAULT_FEEL.bpm), 50, 86)),
    filterHz: Math.round(clampRange(Number(f.filterHz ?? DEFAULT_FEEL.filterHz), 380, 2600)),
    swing: clampRange(Number(f.swing ?? DEFAULT_FEEL.swing), 0, 0.45),
    wobble: clamp01(Number(f.wobble ?? DEFAULT_FEEL.wobble))
  };

  const d = (obj.drums ?? {}) as Record<string, unknown>;
  const drums: DrumPattern =
    isValidDrumRow(d.kick) && isValidDrumRow(d.snare) && isValidDrumRow(d.hat)
      ? { kick: d.kick, snare: d.snare, hat: d.hat }
      : cloneDrumPattern(DRUM_PRESETS[0].pattern);

  return {
    id: typeof obj.id === "string" && obj.id ? obj.id : createId(),
    name: obj.name.trim().slice(0, 36),
    trackId,
    scene,
    mixer,
    feel,
    drums,
    builtIn: false,
    createdAt: typeof obj.createdAt === "number" ? obj.createdAt : Date.now()
  };
}

function loadCustomStations(): SavedStation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeStation)
      .filter((s): s is SavedStation => s !== null);
  } catch {
    return [];
  }
}

function persistCustomStations(stations: SavedStation[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(stations));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function readSharedStationFromHash(): SavedStation | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash.startsWith("#lofi=")) return null;
  try {
    const encoded = hash.slice(6);
    const json = decodeURIComponent(window.atob(encoded));
    return sanitizeStation(JSON.parse(json));
  } catch {
    return null;
  }
}

function buildMusicalLofiPattern(): DrumPattern {
  const kick = Array.from({ length: 16 }, () => false);
  const snare = Array.from({ length: 16 }, () => false);
  const hat = Array.from({ length: 16 }, () => false);

  kick[0] = true;
  if (Math.random() > 0.35) kick[Math.random() > 0.5 ? 7 : 6] = true;
  kick[Math.random() > 0.2 ? 10 : 8] = true;
  if (Math.random() > 0.7) kick[14] = true;

  snare[4] = Math.random() > 0.12;
  snare[12] = true;
  if (Math.random() > 0.65) snare[15] = true;

  const dense = Math.random() > 0.45;
  for (let i = 0; i < 16; i += 2) {
    hat[i] = dense ? Math.random() > 0.15 : Math.random() > 0.42;
  }
  if (Math.random() > 0.55) hat[7] = true;
  if (Math.random() > 0.55) hat[15] = true;

  return { kick, snare, hat };
}

export interface LofiPlayerController {
  tracks: MusicTrack[];
  trackIndex: number;
  currentTrack: MusicTrack;
  activeScene: LofiSceneId;
  stationName: string;
  stationLabel: string;
  activeStationId: string | null;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  repeat: boolean;
  shuffle: boolean;
  vinylOn: boolean;
  rainOn: boolean;
  beatsOn: boolean;
  mixer: StationMixer;
  feel: StationFeel;
  drums: DrumPattern;
  stepInBar: number;
  savedStations: SavedStation[];
  synthProgress: { step: number; total: number };
  fileTime: { current: number; duration: number };
  fileError: string | null;
  playTrack: (index: number, syncBpm?: boolean) => void;
  togglePlay: () => void;
  goNext: () => void;
  goPrev: () => void;
  stop: () => void;
  setVolume: (next: number) => void;
  toggleMute: () => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  toggleVinyl: () => void;
  toggleRain: () => void;
  toggleBeats: () => void;
  setStationName: (name: string) => void;
  setScene: (scene: LofiSceneId) => void;
  setMixerChannel: (channel: keyof StationMixer, value: number) => void;
  setFeelParam: (param: keyof StationFeel, value: number) => void;
  toggleDrumStep: (lane: DrumLane, index: number) => void;
  applyDrumPreset: (presetId: string) => void;
  clearDrums: () => void;
  randomizeDrums: () => void;
  loadStation: (station: SavedStation, autoPlay?: boolean) => void;
  saveCurrentStation: (nameOverride?: string) => SavedStation;
  deleteStation: (stationId: string) => void;
  getShareUrl: () => string;
  seek: (seconds: number) => void;
  audioProps: React.AudioHTMLAttributes<HTMLAudioElement>;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export function useLofiPlayer(): LofiPlayerController {
  const [initialBoot] = useState(() => {
    const shared = readSharedStationFromHash();
    const seed = shared ?? STARTER_STATIONS[0];
    const idx = Math.max(
      0,
      MUSIC_PLAYLIST.findIndex((t) => t.id === seed.trackId)
    );
    return {
      station: seed,
      trackIndex: idx,
      customStations: loadCustomStations(),
      fromHash: shared !== null
    };
  });

  const [trackIndex, setTrackIndex] = useState(initialBoot.trackIndex);
  const [stationName, setStationName] = useState(initialBoot.station.name);
  const [activeStationId, setActiveStationId] = useState<string | null>(
    initialBoot.fromHash ? null : initialBoot.station.id
  );
  const [sceneOverride, setSceneOverride] = useState<LofiSceneId>(initialBoot.station.scene);
  const [mixer, setMixer] = useState<StationMixer>(() => ({ ...initialBoot.station.mixer }));
  const [feel, setFeel] = useState<StationFeel>(() => ({ ...initialBoot.station.feel }));
  const [drums, setDrums] = useState<DrumPattern>(() => cloneDrumPattern(initialBoot.station.drums));
  const [customStations, setCustomStations] = useState<SavedStation[]>(initialBoot.customStations);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [synthProgress, setSynthProgress] = useState({ step: 0, total: 16 });
  const [stepInBar, setStepInBar] = useState(0);
  const [fileTime, setFileTime] = useState({ current: 0, duration: 0 });
  const [fileError, setFileError] = useState<string | null>(null);

  const engineRef = useRef<LofiSynthEngine | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mixerRef = useRef(mixer);
  const feelRef = useRef(feel);
  const drumsRef = useRef(drums);

  useEffect(() => {
    mixerRef.current = mixer;
  }, [mixer]);
  useEffect(() => {
    feelRef.current = feel;
  }, [feel]);
  useEffect(() => {
    drumsRef.current = drums;
  }, [drums]);

  const currentTrack: MusicTrack = MUSIC_PLAYLIST[trackIndex] ?? MUSIC_PLAYLIST[0];
  const effectiveVolume = muted ? 0 : volume;
  const activeScene: LofiSceneId = sceneOverride;
  const stationLabel = stationName.trim() || currentTrack.title;

  const savedStations = useMemo(
    () => [...customStations, ...STARTER_STATIONS],
    [customStations]
  );

  const getEngine = () => {
    if (!engineRef.current) {
      engineRef.current = new LofiSynthEngine();
    }
    return engineRef.current;
  };

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    engineRef.current?.stop();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setStepInBar(0);
  }, []);

  const playTrack = useCallback(
    (index: number, syncBpm = false) => {
      const next = MUSIC_PLAYLIST[index];
      if (!next) return;
      setFileError(null);
      setTrackIndex(index);

      if (next.kind === "synth") {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const nextFeel = syncBpm
          ? { ...feelRef.current, bpm: next.bpm }
          : feelRef.current;
        if (syncBpm) {
          setFeel(nextFeel);
          feelRef.current = nextFeel;
        }
        const engine = getEngine();
        engine.setVolume(effectiveVolume);
        engine.setMixer(mixerRef.current);
        engine.setFeel(nextFeel);
        engine.setDrums(drumsRef.current);
        setSynthProgress({ step: 0, total: next.steps.length });
        setStepInBar(0);
        engine.start(next, (barIdx, totalBars, subStep) => {
          setSynthProgress({ step: barIdx + 1, total: totalBars });
          setStepInBar(subStep);
        });
        setIsPlaying(true);
      } else {
        engineRef.current?.stop();
        setFileTime({ current: 0, duration: 0 });
        setIsPlaying(true);
        window.requestAnimationFrame(() => {
          const el = audioRef.current;
          if (!el) return;
          el.volume = effectiveVolume;
          void el.play().catch(() => {
            setIsPlaying(false);
            setFileError("Could not load this audio file. Check its path inside public/audio/.");
          });
        });
      }
    },
    [effectiveVolume]
  );

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      if (currentTrack.kind === "synth") {
        engineRef.current?.pause();
      } else {
        audioRef.current?.pause();
      }
      setIsPlaying(false);
      return;
    }
    playTrack(trackIndex, false);
  }, [currentTrack.kind, isPlaying, playTrack, trackIndex]);

  const goNext = useCallback(() => {
    if (MUSIC_PLAYLIST.length <= 1) {
      playTrack(0, false);
      return;
    }
    if (shuffle) {
      let nextIdx = trackIndex;
      while (nextIdx === trackIndex) {
        nextIdx = Math.floor(Math.random() * MUSIC_PLAYLIST.length);
      }
      playTrack(nextIdx, false);
      return;
    }
    playTrack((trackIndex + 1) % MUSIC_PLAYLIST.length, false);
  }, [playTrack, shuffle, trackIndex]);

  const goPrev = useCallback(() => {
    playTrack((trackIndex - 1 + MUSIC_PLAYLIST.length) % MUSIC_PLAYLIST.length, false);
  }, [playTrack, trackIndex]);

  const setVolume = useCallback(
    (next: number) => {
      setVolumeState(next);
      if (next > 0 && muted) setMuted(false);
      engineRef.current?.setVolume(next);
      if (audioRef.current) audioRef.current.volume = next;
    },
    [muted]
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    engineRef.current?.setVolume(nextMuted ? 0 : volume);
    if (audioRef.current) audioRef.current.volume = nextMuted ? 0 : volume;
  }, [muted, volume]);

  const toggleRepeat = useCallback(() => setRepeat((prev) => !prev), []);
  const toggleShuffle = useCallback(() => setShuffle((prev) => !prev), []);

  const setMixerChannel = useCallback((channel: keyof StationMixer, value: number) => {
    const clamped = clamp01(value);
    const next = { ...mixerRef.current, [channel]: clamped };
    mixerRef.current = next;
    setMixer(next);
    setActiveStationId(null);
    engineRef.current?.setMixer(next);
  }, []);

  const setFeelParam = useCallback((param: keyof StationFeel, value: number) => {
    const nextVal =
      param === "bpm"
        ? Math.round(clampRange(value, 50, 86))
        : param === "filterHz"
          ? Math.round(clampRange(value, 380, 2600))
          : param === "swing"
            ? clampRange(value, 0, 0.45)
            : clamp01(value);
    const next = { ...feelRef.current, [param]: nextVal };
    feelRef.current = next;
    setFeel(next);
    setActiveStationId(null);
    engineRef.current?.setFeel(next);
  }, []);

  const toggleDrumStep = useCallback((lane: DrumLane, index: number) => {
    if (index < 0 || index >= 16) return;
    const next = cloneDrumPattern(drumsRef.current);
    const turnedOn = !next[lane][index];
    next[lane][index] = turnedOn;
    drumsRef.current = next;
    setDrums(next);
    setActiveStationId(null);
    engineRef.current?.setDrums(next);
    if (turnedOn) {
      if (mixerRef.current.drums <= 0.01) {
        const nextMixer = { ...mixerRef.current, drums: 0.78 };
        mixerRef.current = nextMixer;
        setMixer(nextMixer);
        engineRef.current?.setMixer(nextMixer);
      }
      getEngine().previewDrum(lane);
    }
  }, []);

  const applyDrumPreset = useCallback((presetId: string) => {
    const preset = DRUM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next = cloneDrumPattern(preset.pattern);
    drumsRef.current = next;
    setDrums(next);
    setActiveStationId(null);
    engineRef.current?.setDrums(next);
    // Ensure drums bus is audible if user explicitly selects a groove preset
    if (preset.id !== "still-keys" && mixerRef.current.drums <= 0.01) {
      const nextMixer = { ...mixerRef.current, drums: 0.78 };
      mixerRef.current = nextMixer;
      setMixer(nextMixer);
      engineRef.current?.setMixer(nextMixer);
    }
  }, []);

  const clearDrums = useCallback(() => {
    const next = {
      kick: Array.from({ length: 16 }, () => false),
      snare: Array.from({ length: 16 }, () => false),
      hat: Array.from({ length: 16 }, () => false)
    };
    drumsRef.current = next;
    setDrums(next);
    setActiveStationId(null);
    engineRef.current?.setDrums(next);
  }, []);

  const randomizeDrums = useCallback(() => {
    const next = buildMusicalLofiPattern();
    drumsRef.current = next;
    setDrums(next);
    setActiveStationId(null);
    engineRef.current?.setDrums(next);
    if (mixerRef.current.drums <= 0.01) {
      const nextMixer = { ...mixerRef.current, drums: 0.78 };
      mixerRef.current = nextMixer;
      setMixer(nextMixer);
      engineRef.current?.setMixer(nextMixer);
    }
  }, []);

  const setScene = useCallback((scene: LofiSceneId) => {
    setSceneOverride(scene);
    setActiveStationId(null);
  }, []);

  const vinylOn = mixer.vinyl > 0.01;
  const rainOn = mixer.rain > 0.01;
  const beatsOn = mixer.drums > 0.01;

  const toggleVinyl = useCallback(() => {
    setMixerChannel("vinyl", mixerRef.current.vinyl > 0.01 ? 0 : 0.42);
  }, [setMixerChannel]);

  const toggleRain = useCallback(() => {
    setMixerChannel("rain", mixerRef.current.rain > 0.01 ? 0 : 0.48);
  }, [setMixerChannel]);

  const toggleBeats = useCallback(() => {
    setMixerChannel("drums", mixerRef.current.drums > 0.01 ? 0 : 0.72);
  }, [setMixerChannel]);

  const loadStation = useCallback(
    (station: SavedStation, autoPlay = true) => {
      const nextIdx = Math.max(
        0,
        MUSIC_PLAYLIST.findIndex((t) => t.id === station.trackId)
      );
      const nextMixer = { ...station.mixer };
      const nextFeel = { ...station.feel };
      const nextDrums = cloneDrumPattern(station.drums);

      mixerRef.current = nextMixer;
      feelRef.current = nextFeel;
      drumsRef.current = nextDrums;

      setStationName(station.name);
      setActiveStationId(station.id);
      setSceneOverride(station.scene);
      setMixer(nextMixer);
      setFeel(nextFeel);
      setDrums(nextDrums);
      setTrackIndex(nextIdx);

      engineRef.current?.setMixer(nextMixer);
      engineRef.current?.setFeel(nextFeel);
      engineRef.current?.setDrums(nextDrums);

      if (autoPlay) {
        playTrack(nextIdx, false);
      }
    },
    [playTrack]
  );

  const saveCurrentStation = useCallback(
    (nameOverride?: string): SavedStation => {
      const trimmed = (nameOverride ?? stationName).trim() || `${currentTrack.title} Radio`;
      const saved: SavedStation = {
        id: createId(),
        name: trimmed.slice(0, 36),
        trackId: currentTrack.id,
        scene: sceneOverride,
        mixer: { ...mixerRef.current },
        feel: { ...feelRef.current },
        drums: cloneDrumPattern(drumsRef.current),
        builtIn: false,
        createdAt: Date.now()
      };
      setStationName(saved.name);
      setActiveStationId(saved.id);
      setCustomStations((prev) => {
        const next = [saved, ...prev].slice(0, 12);
        persistCustomStations(next);
        return next;
      });
      return saved;
    },
    [currentTrack.id, currentTrack.title, sceneOverride, stationName]
  );

  const deleteStation = useCallback((stationId: string) => {
    setCustomStations((prev) => {
      const next = prev.filter((s) => s.id !== stationId);
      persistCustomStations(next);
      return next;
    });
    setActiveStationId((prev) => (prev === stationId ? null : prev));
  }, []);

  const getShareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    const payload = {
      name: stationLabel,
      trackId: currentTrack.id,
      scene: sceneOverride,
      mixer: mixerRef.current,
      feel: feelRef.current,
      drums: drumsRef.current
    };
    const encoded = window.btoa(encodeURIComponent(JSON.stringify(payload)));
    return `${window.location.origin}${window.location.pathname}#lofi=${encoded}`;
  }, [currentTrack.id, sceneOverride, stationLabel]);

  const seek = useCallback(
    (seconds: number) => {
      if (currentTrack.kind !== "file" || !audioRef.current) return;
      audioRef.current.currentTime = seconds;
      setFileTime((prev) => ({ ...prev, current: seconds }));
    },
    [currentTrack.kind]
  );

  const audioProps: React.AudioHTMLAttributes<HTMLAudioElement> = {
    src: currentTrack.kind === "file" ? currentTrack.src : undefined,
    loop: repeat && currentTrack.kind === "file",
    onTimeUpdate: (e) => {
      const el = e.currentTarget;
      setFileTime({ current: el.currentTime, duration: el.duration || 0 });
    },
    onLoadedMetadata: (e) => {
      const el = e.currentTarget;
      setFileTime({ current: el.currentTime, duration: el.duration || 0 });
    },
    onEnded: () => {
      if (!repeat) goNext();
    },
    onError: () => {
      if (currentTrack.kind === "file") {
        setIsPlaying(false);
        setFileError("Audio file missing or unsupported — add it under public/audio/.");
      }
    }
  };

  return {
    tracks: MUSIC_PLAYLIST,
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
    vinylOn,
    rainOn,
    beatsOn,
    mixer,
    feel,
    drums,
    stepInBar,
    savedStations,
    synthProgress,
    fileTime,
    fileError,
    playTrack,
    togglePlay,
    goNext,
    goPrev,
    stop,
    setVolume,
    toggleMute,
    toggleRepeat,
    toggleShuffle,
    toggleVinyl,
    toggleRain,
    toggleBeats,
    setStationName,
    setScene,
    setMixerChannel,
    setFeelParam,
    toggleDrumStep,
    applyDrumPreset,
    clearDrums,
    randomizeDrums,
    loadStation,
    saveCurrentStation,
    deleteStation,
    getShareUrl,
    seek,
    audioProps,
    audioRef
  };
}
