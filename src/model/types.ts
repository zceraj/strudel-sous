/**
 * Core data model for Strudel Sous.
 *
 * The GUI never edits Strudel code directly — it edits this model, and
 * `generateCode()` turns the model into a valid Strudel program. This is what
 * lets the interface prevent broken syntax.
 */

/** Two kinds of track, like GarageBand: a drum kit (step sequencer) or a pitched instrument. */
export type TrackType = 'drums' | 'instrument';

/** Instrument tracks can be written as chords on a timeline or as single notes on a piano roll. */
export type InstrumentMode = 'chords' | 'notes';

interface TrackBase {
  id: string;
  type: TrackType;
  name: string;
  muted: boolean;
  solo: boolean;
  /** 0–1.5, emitted as .gain() when not 1. */
  volume: number;
}

export interface DrumRow {
  /** Strudel drum name: "bd", "sd", "hh", ... */
  piece: string;
  /** Which sample of that drum to use (":n" in mini-notation). 0 = the first. */
  variant: number;
  /** One entry per sixteenth note in the bar; true = hit. */
  steps: boolean[];
}

/** One track = one whole drum kit, with a row per drum (like Logic's step sequencer). */
export interface DrumTrack extends TrackBase {
  type: 'drums';
  /** Strudel .bank() name, e.g. "RolandTR909". "" = the default Dirt-Samples kit. */
  kit: string;
  rows: DrumRow[];
}

/** A note on the piano roll. step and len are in sixteenth notes within one bar. */
export interface Note {
  midi: number;
  step: number;
  len: number;
}

/** A chord on the chord timeline. degree = which chord of the key (0 = I). start and len are in eighth notes. */
export interface ChordBlock {
  degree: number;
  start: number;
  len: number;
}

export interface InstrumentTrack extends TrackBase {
  type: 'instrument';
  /** Id in INSTRUMENTS (catalog.ts). */
  instrument: string;
  mode: InstrumentMode;
  /** Key: 0 = C, 1 = C#, ... */
  root: number;
  /** Id in SCALES. */
  scale: string;
  /** Lowest octave shown in the piano roll and keyboard. */
  octave: number;
  /** Sample variant for instruments with several tones (guitar: clean / overdrive / distorted). */
  tone: number;
  /** Synth-only controls. */
  fm: number;
  vibrato: number;
  /** Notes view. */
  notes: Note[];
  /** Chords view. */
  chords: ChordBlock[];
  sevenths: boolean;
  /** Id in STYLES: how the chords are played. */
  style: string;
  /** Chord range: the voicing anchor octave (4 = low, 5 = middle, 6 = high). */
  range: number;
}

export type Track = DrumTrack | InstrumentTrack;

export interface Project {
  name: string;
  /** Tempo in beats per minute. The code uses setcpm(bpm / 4): 4 beats per cycle. */
  bpm: number;
  tracks: Track[];
}
