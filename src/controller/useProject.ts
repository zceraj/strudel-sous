import { useMemo, useState } from 'react';
import { addToSection, createProject, programLines, removeTrackFromSong, type Project, type Track } from '../model';

/** Changes for one track. Drum and instrument tracks have different fields, so either shape is accepted. */
export type TrackChanges = Partial<Track> | Record<string, unknown>;

/** App-level state hook: owns the Project and derives the generated Strudel code. */
export function useProject(initial: Project = createProject()) {
  const [project, setProject] = useState<Project>(initial);
  const lines = useMemo(() => programLines(project), [project]);
  const code = useMemo(() => lines.map((l) => l.text).join('\n'), [lines]);

  /**
   * New tracks go at the bottom of the list and play in one section of the song: `sectionId`
   * (the one you are looking at), or else the first.
   */
  const addTrack = (track: Track, sectionId?: string) =>
    setProject((p) => {
      const added = { ...p, tracks: [...p.tracks, track] };
      const section = sectionId ?? p.arrangement[0];
      return section ? addToSection(added, section, track.id) : added;
    });

  const updateTrack = (id: string, changes: TrackChanges) =>
    setProject((p) => ({ ...p, tracks: p.tracks.map((t) => (t.id === id ? ({ ...t, ...changes } as Track) : t)) }));

  /** Removes the track from the project and from every section of the song. */
  const removeTrack = (id: string) =>
    setProject((p) => removeTrackFromSong({ ...p, tracks: p.tracks.filter((t) => t.id !== id) }, id));

  /** Apply a song change (see model/song.ts), e.g. updateSong((p) => startSong(p)). */
  const updateSong = (change: (p: Project) => Project) => setProject(change);

  const setBpm = (bpm: number) => setProject((p) => ({ ...p, bpm }));

  /** Wipe the workspace: no tracks, and the song back to one empty section. The tempo is kept. */
  const clearTracks = () => setProject((p) => ({ ...createProject(), name: p.name, bpm: p.bpm }));

  return { project, setProject, lines, code, addTrack, updateTrack, removeTrack, updateSong, setBpm, clearTracks };
}
