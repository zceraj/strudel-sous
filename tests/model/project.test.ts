import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useProject } from '../../src/controller/useProject';
import {
  createDrumTrack,
  createInstrumentTrack,
  createProject,
  createTrackFromSpec,
  type DrumTrack,
  type InstrumentTrack,
} from '../../src/model';

describe('F4: a new project starts from scratch', () => {
  it('has a default name and tempo and no tracks', () => {
    const p = createProject();
    expect(p.name).toBe('Untitled');
    expect(p.bpm).toBeGreaterThan(0);
    expect(p.tracks).toEqual([]);
  });

  it('new tracks have nothing filled in: no drum hits, no notes, no chords', () => {
    const d = createDrumTrack();
    expect(d.rows.length).toBeGreaterThan(0);
    expect(d.rows.every((r) => r.steps.every((s) => !s))).toBe(true);
    for (const id of ['piano', 'guitar', 'synthbass', 'sax']) {
      const t = createInstrumentTrack(id);
      expect(t.notes).toEqual([]);
      expect(t.chords).toEqual([]);
    }
  });

  it('piano and guitar open in the Chords view, bass and winds in Notes', () => {
    expect(createInstrumentTrack('piano').mode).toBe('chords');
    expect(createInstrumentTrack('guitar').mode).toBe('chords');
    expect(createInstrumentTrack('synthbass').mode).toBe('notes');
    expect(createInstrumentTrack('sax').mode).toBe('notes');
  });
});

describe('D3: each track keeps its own id, instrument, sound, pattern and settings', () => {
  it('gives every new track a unique id', () => {
    const ids = Array.from({ length: 50 }, (_, i) => (i % 2 ? createDrumTrack() : createInstrumentTrack()).id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('creates tracks with all required properties', () => {
    expect(createDrumTrack()).toEqual({
      id: expect.any(String),
      type: 'drums',
      name: 'Drums',
      kit: expect.any(String),
      rows: expect.any(Array),
      muted: false,
      solo: false,
      volume: 1,
    });
    expect(createInstrumentTrack('harp')).toMatchObject({
      type: 'instrument',
      name: 'Harp',
      instrument: 'harp',
      muted: false,
      solo: false,
      volume: 1,
    });
  });

  it('keeps each track independent of the others', () => {
    const a = createDrumTrack();
    const b = createDrumTrack();
    a.rows[0].steps[0] = true;
    expect(b.rows[0].steps[0]).toBe(false);
  });

  it('creates tracks from the sidebar tiles', () => {
    expect(createTrackFromSpec('drums').type).toBe('drums');
    expect(createTrackFromSpec('instrument:marimba')).toMatchObject({ type: 'instrument', instrument: 'marimba' });
  });
});

describe('D4: changes to the model keep the generated code in sync', () => {
  const setup = () => {
    const { result } = renderHook(() => useProject());
    const drums = createDrumTrack();
    act(() => result.current.addTrack(drums));
    return { result, id: drums.id };
  };
  const drums = (r: ReturnType<typeof setup>['result']) => r.current.project.tracks[0] as DrumTrack;

  it('starts with silence', () => {
    const { result } = renderHook(() => useProject());
    expect(result.current.code).toBe('setcpm(110/4) // 110 BPM, 4 beats per cycle\nsilence');
  });

  it('updates the code when a drum step changes', () => {
    const { result, id } = setup();
    const rows = drums(result).rows.map((r, i) => (i === 0 ? { ...r, steps: r.steps.map((_, j) => j === 0) } : r));
    act(() => result.current.updateTrack(id, { rows }));
    expect(result.current.code).toContain('s("[bd ~ ~ ~] ~ ~ ~").bank("RolandTR808")');
  });

  it('F9: changing the kit updates .bank()', () => {
    const { result, id } = setup();
    const rows = drums(result).rows.map((r, i) => (i === 0 ? { ...r, steps: r.steps.map((_, j) => j === 0) } : r));
    act(() => result.current.updateTrack(id, { rows, kit: 'RolandTR909' }));
    expect(result.current.code).toContain('.bank("RolandTR909")');
    expect(result.current.code).not.toContain('RolandTR808');
  });

  it('F10: tempo and volume changes appear in the code', () => {
    const { result, id } = setup();
    const rows = drums(result).rows.map((r, i) => (i === 0 ? { ...r, steps: r.steps.map((_, j) => j === 0) } : r));
    act(() => {
      result.current.setBpm(90);
      result.current.updateTrack(id, { rows, volume: 0.6 });
    });
    expect(result.current.code).toContain('setcpm(90/4)');
    expect(result.current.code).toContain('.gain(0.6)');
  });

  it('F6: adding tracks puts them at the bottom and layers them with stack()', () => {
    const { result } = setup();
    const piano = createInstrumentTrack('piano', { chords: [{ degree: 0, start: 0, len: 8 }] });
    act(() => {
      result.current.updateTrack(result.current.project.tracks[0].id, {
        rows: drums(result).rows.map((r) => ({ ...r, steps: r.steps.map((_, j) => j === 4) })),
      });
      result.current.addTrack(piano);
    });
    expect(result.current.project.tracks.map((t) => t.name)).toEqual(['Drums', 'Grand Piano']);
    expect(result.current.code).toContain('stack(');
    expect((result.current.project.tracks[1] as InstrumentTrack).chords).toHaveLength(1);
  });

  it('F22: removing a track removes it from the project data and the code', () => {
    const { result } = setup();
    const piano = createInstrumentTrack('piano', { chords: [{ degree: 0, start: 0, len: 8 }] });
    act(() => result.current.addTrack(piano));
    expect(result.current.code).toContain('piano');
    act(() => result.current.removeTrack(piano.id));
    expect(result.current.project.tracks).toHaveLength(1);
    expect(result.current.code).not.toContain('piano');
  });
});
