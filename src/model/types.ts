/**
 * Core data model for Strudel Sous.
 *
 * The GUI never edits Strudel code directly — it edits this model, and
 * `generateCode()` turns the model into a valid Strudel program. This is what
 * lets the interface prevent broken syntax.
 */

/** A sound source a track plays (drum sample bank, synth, etc.). */
export type SoundKind = 'sample' | 'synth';

export interface SoundBlock {
  kind: SoundKind;
  /** Strudel sound name, e.g. "bd", "hh", "sawtooth". */
  name: string;
}

/** A rhythm pattern in Strudel mini-notation, built from a step grid. */
export interface PatternBlock {
  /** One entry per step; true = hit, false = rest. */
  steps: boolean[];
}

export type EffectType = 'lpf' | 'room' | 'delay' | 'gain';

export interface EffectBlock {
  type: EffectType;
  value: number;
}

export interface Track {
  id: string;
  name: string;
  sound: SoundBlock;
  pattern: PatternBlock;
  effects: EffectBlock[];
  muted: boolean;
}

export interface Project {
  name: string;
  /** Tempo in cycles per minute (Strudel's native unit). */
  cpm: number;
  tracks: Track[];
}
