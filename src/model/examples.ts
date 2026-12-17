import { createDrumTrack, createInstrumentTrack, createProject } from './project';
import { addToSection } from './song';
import type { Project } from './types';
import { validateProject } from './persistence';
import beyondTheHorizon from './samples/beyond-the-horizon.json' with { type: 'json' };
import grooveBuildDrop from './samples/groove-build-drop.json' with { type: 'json' };

export type ExampleId = 'horizon' | 'groove' | 'pocket';
export const EXAMPLE_OPTIONS: ReadonlyArray<{ id: ExampleId; name: string; detail: string }> = [
  { id: 'horizon', name: 'Beyond the Horizon', detail: '126 BPM · 10 tracks · 91-second melodic song' },
  { id: 'groove', name: 'Groove Build Drop', detail: '130 BPM · 10 tracks · 37-second dance demo' },
  { id: 'pocket', name: 'Pocket pastry', detail: '104 BPM · 3 tracks · beginner starter' },
];

/** Validate bundled examples through the exact same boundary as user-imported JSON. */
export function exampleProject(id: ExampleId): Project {
  if (id === 'horizon') return validateProject(beyondTheHorizon.project);
  if (id === 'groove') return validateProject(grooveBuildDrop.project);
  return createExample();
}

/** Original starter composition; built through the same model as users' edits. */
export function createExample(): Project {
  const drums = createDrumTrack({ name: 'Pocket drums', volume: 0.65 });
  const hits = [[0, 8, 10], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14], [15]];
  drums.rows = drums.rows.map((r, i) => ({ ...r, steps: r.steps.map((_, step) => hits[i].includes(step)) }));
  const bass = createInstrumentTrack('synthbass', {
    name: 'Warm bass',
    volume: 0.35,
    bars: 2,
    notes: [
      { midi: 36, step: 0, len: 6 },
      { midi: 43, step: 8, len: 4 },
      { midi: 41, step: 16, len: 6 },
      { midi: 43, step: 24, len: 4 },
    ],
  });
  const piano = createInstrumentTrack('piano', {
    volume: 0.4,
    chords: [0, 4, 5, 3].map((degree, i) => ({ degree, start: i * 8, len: 8 })),
    style: 'offbeat',
  });
  let p = { ...createProject(), name: 'Pocket pastry', bpm: 104, tracks: [drums, bass, piano] };
  for (const t of p.tracks) p = addToSection(p, p.sections[0].id, t.id);
  return p;
}
