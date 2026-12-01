import { CHORD_FIRST, DEFAULT_DRUM_ROWS, DEFAULT_KIT, INSTRUMENTS, STEPS } from './catalog';
import type { DrumTrack, InstrumentTrack, Project, Track } from './types';

let nextId = 1;
export const createId = (): string => `track-${nextId++}`;

const emptySteps = () => Array<boolean>(STEPS).fill(false);
const base = { muted: false, solo: false, volume: 1 };

/** A new drum kit track: the default rows, every step off. */
export function createDrumTrack(partial: Partial<DrumTrack> = {}): DrumTrack {
  return {
    ...base,
    id: createId(),
    type: 'drums',
    name: 'Drums',
    kit: DEFAULT_KIT,
    rows: DEFAULT_DRUM_ROWS.map((piece) => ({ piece, variant: 0, steps: emptySteps() })),
    ...partial,
  };
}

/** A new instrument track with no notes and no chords. Piano, guitar etc. open in the Chords view. */
export function createInstrumentTrack(instrument = 'piano', partial: Partial<InstrumentTrack> = {}): InstrumentTrack {
  const inst = INSTRUMENTS[instrument];
  return {
    ...base,
    id: createId(),
    type: 'instrument',
    name: inst.label,
    instrument,
    mode: CHORD_FIRST.includes(instrument) ? 'chords' : 'notes',
    root: 0,
    scale: 'major',
    octave: inst.octave,
    tone: 0,
    fm: 0,
    vibrato: 0,
    notes: [],
    chords: [],
    sevenths: false,
    style: 'beats',
    range: 5,
    ...partial,
  };
}

/** "drums" or "instrument:<id>", as used by the sidebar tiles and drag-and-drop. */
export function createTrackFromSpec(spec: string): Track {
  if (spec === 'drums') return createDrumTrack();
  const [, id] = spec.split(':');
  return createInstrumentTrack(id);
}

/** A brand-new project starts empty: no tracks, nothing filled in. */
export function createProject(): Project {
  return { name: 'Untitled', bpm: 110, tracks: [] };
}
