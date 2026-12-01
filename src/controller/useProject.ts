import { useMemo, useState } from 'react';
import { createProject, programLines, type Project, type Track } from '../model';

/** Changes for one track. Drum and instrument tracks have different fields, so either shape is accepted. */
export type TrackChanges = Partial<Track> | Record<string, unknown>;

/** App-level state hook: owns the Project and derives the generated Strudel code. */
export function useProject(initial: Project = createProject()) {
  const [project, setProject] = useState<Project>(initial);
  const lines = useMemo(() => programLines(project), [project]);
  const code = useMemo(() => lines.map((l) => l.text).join('\n'), [lines]);

  /** New tracks always go at the bottom of the list. */
  const addTrack = (track: Track) => setProject((p) => ({ ...p, tracks: [...p.tracks, track] }));

  const updateTrack = (id: string, changes: TrackChanges) =>
    setProject((p) => ({ ...p, tracks: p.tracks.map((t) => (t.id === id ? ({ ...t, ...changes } as Track) : t)) }));

  const removeTrack = (id: string) => setProject((p) => ({ ...p, tracks: p.tracks.filter((t) => t.id !== id) }));

  const setBpm = (bpm: number) => setProject((p) => ({ ...p, bpm }));

  /** Wipe the workspace: remove every track. The tempo is kept. */
  const clearTracks = () => setProject((p) => ({ ...p, tracks: [] }));

  return { project, setProject, lines, code, addTrack, updateTrack, removeTrack, setBpm, clearTracks };
}
