export type LofiSceneId = "desk" | "rain_window" | "night_campus" | "guitar_corner";

export interface CustomAudioTrack {
  id: string;
  title: string;
  artist: string;
  /** Path inside public/ — e.g. "/audio/amazing-grace.mp3" */
  src: string;
  note?: string;
  scene?: LofiSceneId;
}

export interface SynthChordStep {
  /** Chord MIDI note numbers */
  chord: number[];
  /** Gentle lead melody MIDI notes played across this bar (null = rest) */
  melody: Array<number | null>;
  /** Bar length in beats */
  beats?: number;
}

export interface SynthTrack {
  id: string;
  kind: "synth";
  title: string;
  artist: string;
  note: string;
  scene: LofiSceneId;
  bpm: number;
  steps: SynthChordStep[];
}

export interface FileTrack extends CustomAudioTrack {
  kind: "file";
  scene: LofiSceneId;
}

export type MusicTrack = FileTrack | SynthTrack;

export function estimateSynthDurationSec(track: SynthTrack): number {
  const totalBeats = track.steps.reduce((sum, step) => sum + (step.beats ?? 4), 0);
  return Math.round((totalBeats * 60) / track.bpm);
}

/**
 * Add your own audio files here after placing them inside `public/audio/`.
 * Example:
 * {
 *   id: "my-acoustic-grace",
 *   title: "Amazing Grace (Acoustic)",
 *   artist: "Krunal Gamit",
 *   src: "/audio/amazing-grace.mp3",
 *   note: "Recorded at home",
 *   scene: "guitar_corner"
 * }
 */
export const customAudioTracks: CustomAudioTrack[] = [];

export const synthHymnTracks: SynthTrack[] = [
  {
    id: "amazing-grace-lofi",
    kind: "synth",
    title: "Amazing Grace",
    artist: "Public Domain · Lo-Fi Keys",
    note: "Ephesians 2:8",
    scene: "desk",
    bpm: 60,
    steps: [
      // Intro / Verse 1
      { chord: [53, 57, 60, 64], melody: [60, null, 65, null] },
      { chord: [53, 57, 60, 64], melody: [69, 65, 69, null] },
      { chord: [58, 62, 65, 69], melody: [67, null, 65, null] },
      { chord: [53, 57, 60, 64], melody: [62, null, 60, null] },
      { chord: [50, 53, 57, 60], melody: [60, null, 65, null] },
      { chord: [55, 59, 62, 65], melody: [69, 65, 69, null] },
      { chord: [58, 62, 65, 69], melody: [67, null, 72, null] },
      { chord: [48, 55, 60, 64], melody: [72, null, 69, null] },
      // Verse 2 — lifted octave harmony
      { chord: [53, 57, 60, 64], melody: [72, null, 69, 65] },
      { chord: [50, 53, 57, 60], melody: [69, null, 67, null] },
      { chord: [58, 62, 65, 69], melody: [65, null, 62, 60] },
      { chord: [53, 57, 60, 64], melody: [60, null, 65, null] },
      { chord: [50, 53, 57, 60], melody: [69, 65, 69, null] },
      { chord: [55, 58, 62, 65], melody: [67, null, 65, null] },
      { chord: [48, 55, 58, 62], melody: [64, null, 65, null] },
      { chord: [53, 57, 60, 64], melody: [65, null, null, null] }
    ]
  },
  {
    id: "be-thou-my-vision-lofi",
    kind: "synth",
    title: "Be Thou My Vision",
    artist: "Irish Hymn · Lo-Fi Keys",
    note: "Psalm 23",
    scene: "rain_window",
    bpm: 64,
    steps: [
      { chord: [50, 54, 57, 61], melody: [62, null, 62, 64] },
      { chord: [47, 50, 54, 57], melody: [66, null, 64, 62] },
      { chord: [55, 59, 62, 66], melody: [59, null, 57, 59] },
      { chord: [57, 61, 64, 69], melody: [62, null, null, null] },
      { chord: [50, 54, 57, 61], melody: [66, null, 66, 69] },
      { chord: [47, 50, 54, 57], melody: [71, null, 69, 66] },
      { chord: [55, 59, 62, 66], melody: [69, 66, 64, 62] },
      { chord: [57, 62, 64, 69], melody: [64, null, null, null] },
      // Second verse — open reflection
      { chord: [47, 50, 54, 57], melody: [66, null, 69, 71] },
      { chord: [55, 59, 62, 66], melody: [74, null, 71, 69] },
      { chord: [50, 54, 57, 61], melody: [69, null, 66, 64] },
      { chord: [57, 61, 64, 67], melody: [64, null, 62, null] },
      { chord: [50, 54, 57, 61], melody: [66, null, 64, 62] },
      { chord: [47, 50, 54, 57], melody: [62, null, 59, 57] },
      { chord: [55, 59, 62, 66], melody: [62, null, 64, null] },
      { chord: [50, 54, 57, 64], melody: [62, null, null, null] }
    ]
  },
  {
    id: "it-is-well-lofi",
    kind: "synth",
    title: "It Is Well",
    artist: "Philip Bliss · Lo-Fi Keys",
    note: "Philippians 4:7",
    scene: "night_campus",
    bpm: 58,
    steps: [
      { chord: [48, 52, 55, 59], melody: [67, null, 67, 65] },
      { chord: [53, 57, 60, 64], melody: [64, null, 64, 62] },
      { chord: [50, 53, 57, 60], melody: [62, null, 64, 65] },
      { chord: [55, 59, 62, 65], melody: [67, null, null, null] },
      { chord: [45, 48, 52, 55], melody: [72, null, 72, 71] },
      { chord: [53, 57, 60, 64], melody: [69, null, 69, 67] },
      { chord: [50, 53, 57, 60], melody: [65, null, 64, 62] },
      { chord: [48, 55, 59, 64], melody: [67, null, null, null] },
      // Chorus — "It is well with my soul"
      { chord: [55, 59, 62, 67], melody: [67, null, 67, null] },
      { chord: [48, 52, 55, 59], melody: [67, null, 69, 67] },
      { chord: [53, 57, 60, 64], melody: [69, null, 72, null] },
      { chord: [50, 53, 57, 60], melody: [71, null, 69, 67] },
      { chord: [45, 48, 52, 55], melody: [69, null, 67, null] },
      { chord: [53, 57, 60, 64], melody: [65, null, 64, 62] },
      { chord: [55, 59, 62, 65], melody: [62, null, 64, null] },
      { chord: [48, 52, 55, 62], melody: [60, null, null, null] }
    ]
  },
  {
    id: "great-is-thy-faithfulness-lofi",
    kind: "synth",
    title: "Great Is Thy Faithfulness",
    artist: "William Runyan · Lo-Fi Keys",
    note: "Lamentations 3:22–23",
    scene: "guitar_corner",
    bpm: 60,
    steps: [
      { chord: [51, 55, 58, 62], melody: [67, null, 67, 67] },
      { chord: [48, 51, 55, 58], melody: [67, null, 65, 65] },
      { chord: [56, 60, 63, 67], melody: [68, null, 68, 68] },
      { chord: [58, 62, 65, 68], melody: [67, null, 63, null] },
      { chord: [51, 55, 58, 62], melody: [70, null, 70, 67] },
      { chord: [56, 60, 63, 67], melody: [72, null, 70, 68] },
      { chord: [53, 56, 60, 63], melody: [67, null, 65, null] },
      { chord: [51, 58, 62, 67], melody: [63, null, null, null] },
      // Refrain
      { chord: [58, 62, 65, 68], melody: [70, null, 70, null] },
      { chord: [51, 55, 58, 62], melody: [70, null, 67, 63] },
      { chord: [56, 60, 63, 67], melody: [72, null, 72, null] },
      { chord: [53, 56, 60, 63], melody: [72, null, 70, 68] },
      { chord: [51, 55, 58, 62], melody: [67, null, 65, 63] },
      { chord: [48, 51, 55, 58], melody: [65, null, 67, 68] },
      { chord: [58, 62, 65, 68], melody: [67, null, 65, null] },
      { chord: [51, 55, 58, 62], melody: [63, null, null, null] }
    ]
  },
  {
    id: "how-great-thou-art-lofi",
    kind: "synth",
    title: "How Great Thou Art",
    artist: "Stuart Hine · Lo-Fi Keys",
    note: "Psalm 8 · Evening keys",
    scene: "night_campus",
    bpm: 62,
    steps: [
      { chord: [46, 50, 53, 57], melody: [58, null, 62, 65] },
      { chord: [46, 50, 53, 57], melody: [65, null, 67, 65] },
      { chord: [51, 55, 58, 62], melody: [67, null, 67, 69] },
      { chord: [46, 50, 53, 57], melody: [65, null, null, null] },
      { chord: [53, 57, 60, 63], melody: [63, null, 65, 67] },
      { chord: [51, 55, 58, 62], melody: [65, null, 62, null] },
      { chord: [53, 57, 60, 63], melody: [60, null, 62, null] },
      { chord: [46, 50, 53, 57], melody: [58, null, null, null] },
      // Chorus — "Then sings my soul"
      { chord: [46, 50, 53, 57], melody: [65, null, 70, null] },
      { chord: [51, 55, 58, 62], melody: [74, null, 72, 70] },
      { chord: [46, 50, 53, 57], melody: [70, null, 67, 65] },
      { chord: [43, 46, 50, 53], melody: [67, null, 65, null] },
      { chord: [51, 55, 58, 62], melody: [63, null, 67, 70] },
      { chord: [46, 50, 53, 57], melody: [69, null, 65, null] },
      { chord: [53, 57, 60, 63], melody: [65, null, 63, 62] },
      { chord: [46, 53, 57, 62], melody: [58, null, null, null] }
    ]
  },
  {
    id: "come-thou-fount-lofi",
    kind: "synth",
    title: "Come Thou Fount",
    artist: "Robert Robinson · Lo-Fi Keys",
    note: "1 Samuel 7:12 · Warm study",
    scene: "desk",
    bpm: 66,
    steps: [
      { chord: [55, 59, 62, 66], melody: [59, null, 57, 55] },
      { chord: [50, 54, 57, 60], melody: [59, null, 62, 64] },
      { chord: [48, 52, 55, 59], melody: [64, null, 62, 59] },
      { chord: [55, 59, 62, 66], melody: [62, null, null, null] },
      { chord: [55, 59, 62, 66], melody: [67, null, 66, 62] },
      { chord: [50, 54, 57, 60], melody: [64, null, 62, 59] },
      { chord: [48, 52, 55, 59], melody: [57, null, 59, null] },
      { chord: [55, 59, 62, 66], melody: [55, null, null, null] },
      // Bridge — "Streams of mercy"
      { chord: [52, 55, 59, 62], melody: [67, null, 69, 71] },
      { chord: [50, 54, 57, 60], melody: [71, null, 69, 67] },
      { chord: [48, 52, 55, 59], melody: [69, null, 67, 64] },
      { chord: [55, 59, 62, 66], melody: [67, null, null, null] },
      { chord: [52, 55, 59, 62], melody: [67, null, 64, 62] },
      { chord: [48, 52, 55, 59], melody: [60, null, 59, 57] },
      { chord: [50, 54, 57, 60], melody: [59, null, 57, null] },
      { chord: [55, 59, 62, 66], melody: [55, null, null, null] }
    ]
  },
  {
    id: "blessed-assurance-lofi",
    kind: "synth",
    title: "Blessed Assurance",
    artist: "Fanny Crosby · Lo-Fi Keys",
    note: "Hebrews 10:22 · Soft groove",
    scene: "guitar_corner",
    bpm: 64,
    steps: [
      { chord: [50, 54, 57, 61], melody: [66, null, 64, 62] },
      { chord: [55, 59, 62, 66], melody: [69, null, 69, null] },
      { chord: [50, 54, 57, 61], melody: [66, null, 69, 71] },
      { chord: [57, 61, 64, 67], melody: [69, null, null, null] },
      { chord: [50, 54, 57, 61], melody: [66, null, 64, 62] },
      { chord: [47, 50, 54, 57], melody: [62, null, 59, 57] },
      { chord: [55, 59, 62, 66], melody: [62, null, 64, null] },
      { chord: [50, 54, 57, 64], melody: [62, null, null, null] },
      // Chorus — "This is my story"
      { chord: [50, 54, 57, 61], melody: [69, null, 69, 69] },
      { chord: [55, 59, 62, 66], melody: [74, null, 71, 69] },
      { chord: [50, 54, 57, 61], melody: [66, null, 69, 71] },
      { chord: [57, 61, 64, 67], melody: [69, null, null, null] },
      { chord: [47, 50, 54, 57], melody: [69, null, 66, 62] },
      { chord: [55, 59, 62, 66], melody: [64, null, 62, 59] },
      { chord: [57, 61, 64, 67], melody: [64, null, 62, null] },
      { chord: [50, 54, 57, 61], melody: [62, null, null, null] }
    ]
  },
  {
    id: "nearer-my-god-lofi",
    kind: "synth",
    title: "Nearer, My God, To Thee",
    artist: "Lowell Mason · Lo-Fi Keys",
    note: "Psalm 73:28 · Late night",
    scene: "rain_window",
    bpm: 56,
    steps: [
      { chord: [48, 52, 55, 59], melody: [64, null, 62, 60] },
      { chord: [53, 57, 60, 64], melody: [60, null, 57, 57] },
      { chord: [48, 52, 55, 59], melody: [55, null, 60, 64] },
      { chord: [55, 59, 62, 65], melody: [62, null, null, null] },
      { chord: [48, 52, 55, 59], melody: [64, null, 62, 60] },
      { chord: [53, 57, 60, 64], melody: [60, null, 57, 57] },
      { chord: [55, 59, 62, 65], melody: [55, null, 59, 62] },
      { chord: [48, 52, 55, 59], melody: [60, null, null, null] },
      // Lift — "Even though it be a cross"
      { chord: [45, 48, 52, 55], melody: [67, null, 69, 67] },
      { chord: [53, 57, 60, 64], melody: [67, null, 64, 67] },
      { chord: [48, 52, 55, 59], melody: [67, null, 69, 67] },
      { chord: [55, 59, 62, 65], melody: [64, null, 62, null] },
      { chord: [48, 52, 55, 59], melody: [64, null, 62, 60] },
      { chord: [53, 57, 60, 64], melody: [60, null, 57, 57] },
      { chord: [55, 59, 62, 65], melody: [59, null, 60, 62] },
      { chord: [48, 52, 55, 62], melody: [60, null, null, null] }
    ]
  }
];

export const MUSIC_PLAYLIST: MusicTrack[] = [
  ...customAudioTracks.map((t): FileTrack => ({
    ...t,
    kind: "file",
    scene: t.scene ?? "guitar_corner"
  })),
  ...synthHymnTracks
];
