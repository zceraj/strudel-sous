import { INSTRUMENTS, SOUNDS, STEPS } from './catalog';
import type { DrumTrack, InstrumentTrack, ProtoTrack, SoundsTrack, TrackType } from './types';

let nextId = 1;
const id = () => `t${nextId++}`;
const empty = () => Array<boolean>(STEPS).fill(false);
const hitsAt = (...steps: number[]) => empty().map((_, i) => steps.includes(i));
const base = { muted: false, solo: false, volume: 1 };

export function newDrumTrack(): DrumTrack {
  return {
    ...base,
    id: id(),
    type: 'drums',
    name: 'Drums',
    kit: 'RolandTR808',
    rows: ['bd', 'sd', 'hh', 'oh'].map((piece) => ({ piece, variant: 0, steps: empty() })),
  };
}

export function newInstrumentTrack(instrument = 'piano'): InstrumentTrack {
  const inst = INSTRUMENTS[instrument];
  return {
    ...base,
    id: id(),
    type: 'instrument',
    name: inst.label,
    instrument,
    notes: [],
    root: 0,
    scale: 'major',
    octave: inst.octave,
    fm: 0,
    vibrato: 0,
  };
}

export function newSoundsTrack(sound = 'wind'): SoundsTrack {
  return {
    ...base,
    id: id(),
    type: 'sounds',
    name: SOUNDS[sound].label,
    sound,
    variant: 0,
    steps: empty(),
    loopBars: 2,
  };
}

export const NEW_TRACK: Record<TrackType, () => ProtoTrack> = {
  drums: newDrumTrack,
  instrument: () => newInstrumentTrack(),
  sounds: () => newSoundsTrack(),
};

/** A small starter song so the prototype makes sound immediately. */
export function demoTracks(): ProtoTrack[] {
  const drums = newDrumTrack();
  drums.kit = 'RolandTR909';
  drums.rows[0].steps = hitsAt(0, 4, 8, 12, 14);
  drums.rows[1].steps = hitsAt(4, 12);
  drums.rows[2].steps = hitsAt(0, 2, 4, 6, 8, 10, 12);
  drums.rows[3].steps = hitsAt(14);

  const keys = newInstrumentTrack('piano');
  // C major chord, then A minor chord (C4 = 60)
  keys.notes = [60, 64, 67].map((midi) => ({ midi, step: 0 })).concat([57, 60, 64].map((midi) => ({ midi, step: 8 })));

  const bass = newInstrumentTrack('synthbass');
  bass.notes = [
    { midi: 36, step: 0 },
    { midi: 36, step: 3 },
    { midi: 45, step: 8 },
    { midi: 43, step: 14 },
  ];
  bass.volume = 0.6;

  return [drums, keys, bass];
}
