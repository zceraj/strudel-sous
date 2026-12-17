/**
 * Pure immutable track duplication and reordering utilities for the project model.
 */
import { createId } from './project';
import type { Project } from './types';

/** Independent nested patterns and the same section participation as the original. */
export function duplicateTrack(p: Project, id: string): Project {
  const at = p.tracks.findIndex((t) => t.id === id);
  if (at < 0) return p;
  const copy = structuredClone(p.tracks[at]);
  copy.id = createId();
  copy.name = (copy.name.slice(0, 70) + ' copy').trim();
  return {
    ...p,
    tracks: [...p.tracks.slice(0, at + 1), copy, ...p.tracks.slice(at + 1)],
    sections: p.sections.map((s) => ({
      ...s,
      parts: s.parts[id] ? { ...s.parts, [copy.id]: [...s.parts[id]] } : s.parts,
    })),
  };
}

/** Moves the selected track by one position while preserving the other tracks. */
export function moveTrack(p: Project, id: string, by: -1 | 1): Project {
  const at = p.tracks.findIndex((t) => t.id === id);
  const to = at + by;
  if (at < 0 || to < 0 || to >= p.tracks.length) return p;
  const tracks = [...p.tracks];
  [tracks[at], tracks[to]] = [tracks[to], tracks[at]];
  return { ...p, tracks };
}

/** Move one stable track to a final list index in one history transaction. */
export function reorderTrack(p: Project, id: string, to: number): Project {
  const from = p.tracks.findIndex((t) => t.id === id);
  if (from < 0 || !Number.isInteger(to) || to < 0 || to >= p.tracks.length || from === to) return p;
  const tracks = [...p.tracks];
  const [track] = tracks.splice(from, 1);
  tracks.splice(to, 0, track);
  return { ...p, tracks };
}
