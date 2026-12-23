import { useCallback, useEffect, useRef, useState } from "react";
import { MUSIC_PLAYLIST, type MusicTrack } from "../../../data/musicLibrary";
import { LofiSynthEngine } from "./lofiEngine";

export interface LofiPlayerController {
  tracks: MusicTrack[];
  trackIndex: number;
  currentTrack: MusicTrack;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  repeat: boolean;
  shuffle: boolean;
  vinylOn: boolean;
  rainOn: boolean;
  beatsOn: boolean;
  synthProgress: { step: number; total: number };
  fileTime: { current: number; duration: number };
  fileError: string | null;
  playTrack: (index: number) => void;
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
  seek: (seconds: number) => void;
  audioProps: React.AudioHTMLAttributes<HTMLAudioElement>;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

export function useLofiPlayer(): LofiPlayerController {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.65);
  const [muted, setMuted] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [vinylOn, setVinylOn] = useState(true);
  const [rainOn, setRainOn] = useState(false);
  const [beatsOn, setBeatsOn] = useState(true);
  const [synthProgress, setSynthProgress] = useState({ step: 0, total: 16 });
  const [fileTime, setFileTime] = useState({ current: 0, duration: 0 });
  const [fileError, setFileError] = useState<string | null>(null);

  const engineRef = useRef<LofiSynthEngine | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack: MusicTrack = MUSIC_PLAYLIST[trackIndex] ?? MUSIC_PLAYLIST[0];
  const effectiveVolume = muted ? 0 : volume;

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
  }, []);

  const playTrack = useCallback(
    (index: number) => {
      const next = MUSIC_PLAYLIST[index];
      if (!next) return;
      setFileError(null);
      setTrackIndex(index);

      if (next.kind === "synth") {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const engine = getEngine();
        engine.setVolume(effectiveVolume);
        engine.setVinyl(vinylOn);
        engine.setRain(rainOn);
        engine.setBeats(beatsOn);
        setSynthProgress({ step: 0, total: next.steps.length });
        engine.start(next, (step, total) => {
          setSynthProgress({ step: step + 1, total });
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
    [beatsOn, effectiveVolume, rainOn, vinylOn]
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
    playTrack(trackIndex);
  }, [currentTrack.kind, isPlaying, playTrack, trackIndex]);

  const goNext = useCallback(() => {
    if (MUSIC_PLAYLIST.length <= 1) {
      playTrack(0);
      return;
    }
    if (shuffle) {
      let nextIdx = trackIndex;
      while (nextIdx === trackIndex) {
        nextIdx = Math.floor(Math.random() * MUSIC_PLAYLIST.length);
      }
      playTrack(nextIdx);
      return;
    }
    playTrack((trackIndex + 1) % MUSIC_PLAYLIST.length);
  }, [playTrack, shuffle, trackIndex]);

  const goPrev = useCallback(() => {
    playTrack((trackIndex - 1 + MUSIC_PLAYLIST.length) % MUSIC_PLAYLIST.length);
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

  const toggleVinyl = useCallback(() => {
    const next = !vinylOn;
    setVinylOn(next);
    engineRef.current?.setVinyl(next);
  }, [vinylOn]);

  const toggleRain = useCallback(() => {
    const next = !rainOn;
    setRainOn(next);
    engineRef.current?.setRain(next);
  }, [rainOn]);

  const toggleBeats = useCallback(() => {
    const next = !beatsOn;
    setBeatsOn(next);
    engineRef.current?.setBeats(next);
  }, [beatsOn]);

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
    seek,
    audioProps,
    audioRef
  };
}
