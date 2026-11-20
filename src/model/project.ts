import type { Project, Track } from './types';

let nextId = 1;
export const createId = (): string => `track-${nextId++}`;

export function createTrack(partial: Partial<Track> = {}): Track {
  return {
    id: createId(),
    name: 'Drums',
    sound: { kind: 'sample', name: 'bd' },
    pattern: { steps: [true, false, false, false, true, false, false, false] },
    effects: [],
    muted: false,
    ...partial,
  };
}

export function createProject(): Project {
  return { name: 'Untitled', cpm: 30, tracks: [createTrack()] };
}
