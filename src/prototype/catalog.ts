/**
 * Everything the prototype can play, grouped the way a beginner thinks about it
 * (GarageBand-style track types) rather than the way Strudel implements it.
 */
import { DRUM_KITS } from './drumKits';

export { DRUM_KITS };

/** Steps per cycle. 16 = sixteenth notes in a 4-beat bar, like GarageBand's step sequencer. */
export const STEPS = 16;
export const STEPS_PER_BEAT = 4;

// ---------- Drums ----------

export const DRUM_PIECES: Record<string, string> = {
  bd: 'Kick',
  sd: 'Snare',
  rim: 'Rimshot',
  cp: 'Clap',
  hh: 'Closed hi-hat',
  oh: 'Open hi-hat',
  lt: 'Low tom',
  mt: 'Mid tom',
  ht: 'High tom',
  rd: 'Ride',
  cr: 'Crash',
  sh: 'Shaker',
  cb: 'Cowbell',
  tb: 'Tambourine',
  perc: 'Percussion',
  misc: 'Misc',
};

/** Shown first in the kit list; the rest are behind search (68 kits in total). */
export const FEATURED_KITS = ['RolandTR808', 'RolandTR909', 'LinnDrum', 'AkaiMPC60', 'RolandTR707', ''];

/** "RolandTR808" -> "Roland TR808", "" -> "Default kit". */
export function kitLabel(kit: string): string {
  if (!kit) return 'Default kit';
  return kit.replace(/([a-z])([A-Z])/g, '$1 $2');
}

// ---------- Pitched instruments ----------

export type InstrumentSource = 'sample' | 'synth';

export interface Instrument {
  id: string;
  label: string;
  /** Strudel sound name passed to .s(). */
  sound: string;
  source: InstrumentSource;
  /** Lowest octave shown in the piano roll by default (fits the instrument's real range). */
  octave: number;
}

// Kalimba and Ocarina are left out: their VCSL files sit in folders with a comma in the name,
// and Chrome refuses to download them (ERR_RESPONSE_HEADERS_MULTIPLE_CONTENT_DISPOSITION).
export const INSTRUMENT_GROUPS: Array<{ group: string; instruments: Instrument[] }> = [
  {
    group: 'Keys',
    instruments: [
      { id: 'piano', label: 'Grand Piano', sound: 'piano', source: 'sample', octave: 3 },
      { id: 'fmpiano', label: 'Electric Piano', sound: 'fmpiano', source: 'sample', octave: 3 },
      { id: 'organ', label: 'Organ', sound: 'organ_full', source: 'sample', octave: 3 },
      { id: 'clavi', label: 'Clavi Synth', sound: 'clavisynth', source: 'sample', octave: 3 },
    ],
  },
  {
    group: 'Mallets & Bells',
    instruments: [
      { id: 'marimba', label: 'Marimba', sound: 'marimba', source: 'sample', octave: 3 },
      { id: 'vibraphone', label: 'Vibraphone', sound: 'vibraphone', source: 'sample', octave: 3 },
      { id: 'xylophone', label: 'Xylophone', sound: 'xylophone_medium_ff', source: 'sample', octave: 4 },
      { id: 'glockenspiel', label: 'Glockenspiel', sound: 'glockenspiel', source: 'sample', octave: 5 },
      { id: 'tubularbells', label: 'Tubular Bells', sound: 'tubularbells', source: 'sample', octave: 3 },
    ],
  },
  {
    group: 'Strings',
    instruments: [
      { id: 'harp', label: 'Harp', sound: 'harp', source: 'sample', octave: 3 },
      { id: 'folkharp', label: 'Folk Harp', sound: 'folkharp', source: 'sample', octave: 3 },
      { id: 'strumstick', label: 'Strumstick', sound: 'strumstick', source: 'sample', octave: 3 },
    ],
  },
  {
    group: 'Winds',
    instruments: [
      { id: 'sax', label: 'Saxophone', sound: 'sax', source: 'sample', octave: 3 },
      { id: 'recorder', label: 'Recorder', sound: 'recorder_alto_sus', source: 'sample', octave: 4 },
      { id: 'harmonica', label: 'Harmonica', sound: 'harmonica', source: 'sample', octave: 3 },
    ],
  },
  {
    group: 'Synths',
    instruments: [
      { id: 'synthbass', label: 'Synth Bass', sound: 'sawtooth', source: 'synth', octave: 2 },
      { id: 'lead', label: 'Square Lead', sound: 'square', source: 'synth', octave: 4 },
      { id: 'softsynth', label: 'Soft Synth', sound: 'triangle', source: 'synth', octave: 3 },
      { id: 'puretone', label: 'Pure Tone', sound: 'sine', source: 'synth', octave: 4 },
    ],
  },
];

export const INSTRUMENTS: Record<string, Instrument> = Object.fromEntries(
  INSTRUMENT_GROUPS.flatMap((g) => g.instruments).map((i) => [i.id, i]),
);

export const SYNTH_WAVES = ['sine', 'triangle', 'square', 'sawtooth'] as const;

export const SCALES: Record<string, { label: string; intervals: number[] }> = {
  major: { label: 'Major', intervals: [0, 2, 4, 5, 7, 9, 11] },
  minor: { label: 'Minor', intervals: [0, 2, 3, 5, 7, 8, 10] },
  majpent: { label: 'Major pentatonic', intervals: [0, 2, 4, 7, 9] },
  minpent: { label: 'Minor pentatonic', intervals: [0, 3, 5, 7, 10] },
  blues: { label: 'Blues', intervals: [0, 3, 5, 6, 7, 10] },
  chromatic: { label: 'All notes', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
};

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** MIDI 60 -> "C4" (Strudel uses C4 = 60). */
export const midiToName = (midi: number) => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
export const isBlackKey = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);

/** Piano-roll rows: every note of the scale across two octaves, highest first. */
export function scaleRows(root: number, scale: string, octave: number): number[] {
  const base = (octave + 1) * 12 + root;
  const rows: number[] = [];
  for (let o = 0; o < 2; o++) for (const i of SCALES[scale].intervals) rows.push(base + o * 12 + i);
  rows.push(base + 24);
  return rows.reverse();
}

// ---------- Sounds & loops ----------

export type SoundMode = 'hits' | 'loop';

export interface SoundOption {
  id: string;
  label: string;
  sound: string;
  /** How many variants the sample has (0 = synth noise, no variants). */
  variants: number;
  mode: SoundMode;
}

export const SOUND_GROUPS: Array<{ group: string; sounds: SoundOption[] }> = [
  {
    group: 'Nature & Space',
    sounds: [
      { id: 'wind', label: 'Wind', sound: 'wind', variants: 10, mode: 'hits' },
      { id: 'birds', label: 'Birds', sound: 'birds', variants: 10, mode: 'hits' },
      { id: 'insect', label: 'Insects', sound: 'insect', variants: 3, mode: 'hits' },
      { id: 'crow', label: 'Crow', sound: 'crow', variants: 4, mode: 'hits' },
      { id: 'space', label: 'Space', sound: 'space', variants: 18, mode: 'hits' },
    ],
  },
  {
    group: 'Breakbeat loops',
    sounds: [
      { id: 'breaks125', label: 'Break 125', sound: 'breaks125', variants: 2, mode: 'loop' },
      { id: 'breaks165', label: 'Break 165', sound: 'breaks165', variants: 1, mode: 'loop' },
    ],
  },
  {
    group: 'Voices & FX',
    sounds: [
      { id: 'numbers', label: 'Spoken numbers', sound: 'numbers', variants: 9, mode: 'hits' },
      { id: 'metal', label: 'Metal hits', sound: 'metal', variants: 10, mode: 'hits' },
      { id: 'glitch', label: 'Glitch', sound: 'glitch', variants: 8, mode: 'hits' },
    ],
  },
  {
    group: 'Noise',
    sounds: [
      { id: 'white', label: 'White noise', sound: 'white', variants: 0, mode: 'hits' },
      { id: 'pink', label: 'Pink noise', sound: 'pink', variants: 0, mode: 'hits' },
      { id: 'brown', label: 'Brown noise', sound: 'brown', variants: 0, mode: 'hits' },
    ],
  },
];

export const SOUNDS: Record<string, SoundOption> = Object.fromEntries(
  SOUND_GROUPS.flatMap((g) => g.sounds).map((s) => [s.id, s]),
);
