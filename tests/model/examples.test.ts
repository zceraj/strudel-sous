import { describe, expect, it } from 'vitest';
import { EXAMPLE_OPTIONS, exampleProject, parseProject, serializeProject } from '../../src/model';

describe('Built-in example compositions', () => {
  it('offers Beyond the Horizon first, plus Groove Build Drop and the original starter', () => {
    expect(EXAMPLE_OPTIONS.map(({ id }) => id)).toEqual(['horizon', 'groove', 'pocket']);
  });
  it.each([
    ['horizon', 'Beyond the Horizon', 126, 10, 5],
    ['groove', 'Groove Build Drop (Demo)', 130, 10, 5],
    ['pocket', 'Pocket pastry', 104, 3, 1],
  ] as const)('%s validates and round-trips through regular JSON import', (id, name, bpm, tracks, sections) => {
    const project = exampleProject(id);
    expect(project.name).toBe(name);
    expect(project.bpm).toBe(bpm);
    expect(project.tracks).toHaveLength(tracks);
    expect(project.sections).toHaveLength(sections);
    expect(parseProject(serializeProject(project)).project).toEqual(project);
  });
  it('returns an independent project object on every selection', () => {
    const first = exampleProject('horizon');
    first.tracks[0].name = 'Changed';
    expect(exampleProject('horizon').tracks[0].name).toBe('Pulse kick');
  });
});
