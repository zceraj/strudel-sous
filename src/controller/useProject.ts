import { useMemo, useState } from 'react';
import { createProject, createTrack, generateCode, type Project, type Track } from '../model';

/** App-level state hook: owns the Project and derives the generated Strudel code. */
export function useProject(initial: Project = createProject()) {
  const [project, setProject] = useState<Project>(initial);
  const code = useMemo(() => generateCode(project), [project]);

  const addTrack = (partial?: Partial<Track>) =>
    setProject((p) => ({ ...p, tracks: [...p.tracks, createTrack(partial)] }));

  const updateTrack = (id: string, changes: Partial<Track>) =>
    setProject((p) => ({ ...p, tracks: p.tracks.map((t) => (t.id === id ? { ...t, ...changes } : t)) }));

  const removeTrack = (id: string) => setProject((p) => ({ ...p, tracks: p.tracks.filter((t) => t.id !== id) }));

  const setCpm = (cpm: number) => setProject((p) => ({ ...p, cpm }));

  return { project, setProject, code, addTrack, updateTrack, removeTrack, setCpm };
}
