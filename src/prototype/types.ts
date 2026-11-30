/** Three track types, mirroring GarageBand: Drummer / Software Instrument / Audio loops. */
export type TrackType = 'drums' | 'instrument' | 'sounds';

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
  piece: string; // "bd", "sd", ...
  variant: number; // which sample of that piece (":n" in mini-notation)
  steps: boolean[];
}

/** One track = one whole kit (like Logic's step sequencer), not one track per drum. */
export interface DrumTrack extends TrackBase {
  type: 'drums';
  kit: string; // Strudel .bank() name, "" = default
  rows: DrumRow[];
}

export interface Note {
  midi: number;
  step: number;
}

export interface InstrumentTrack extends TrackBase {
  type: 'instrument';
  instrument: string; // id in INSTRUMENTS
  notes: Note[];
  root: number; // 0 = C
  scale: string;
  octave: number;
  /** Synth-only "smart controls". */
  fm: number;
  vibrato: number;
}

export interface SoundsTrack extends TrackBase {
  type: 'sounds';
  sound: string; // id in SOUNDS
  variant: number;
  steps: boolean[];
  loopBars: number; // for loops: how many cycles the loop is stretched over
}

export type ProtoTrack = DrumTrack | InstrumentTrack | SoundsTrack;
