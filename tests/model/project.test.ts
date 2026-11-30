import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useProject } from '../../src/controller/useProject';
import { createProject, createTrack } from '../../src/model';

describe('D3: each track keeps its own id, instrument, sound, pattern and settings', () => {
  it('gives every new track a unique id', () => {
    const ids = Array.from({ length: 50 }, () => createTrack().id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('creates tracks with all required properties', () => {
    const t = createTrack();
    expect(t).toEqual({
      id: expect.any(String),
      name: expect.any(String),
      sound: { kind: 'sample', name: expect.any(String) },
      pattern: { steps: expect.any(Array) },
      effects: [],
      muted: false,
    });
  });

  it('keeps each track independent of the others', () => {
    const a = createTrack({ sound: { kind: 'sample', name: 'bd' } });
    const b = createTrack({ sound: { kind: 'sample', name: 'hh' }, effects: [{ type: 'gain', value: 0.5 }] });
    a.pattern.steps[0] = true;
    expect(b.pattern.steps[0]).toBe(false);
    expect(a.effects).toEqual([]);
    expect(b.sound.name).toBe('hh');
  });

  it('starts a new project with a default name, tempo and one empty track (F4)', () => {
    const p = createProject();
    expect(p.name).toBe('Untitled');
    expect(p.cpm).toBeGreaterThan(0);
    expect(p.tracks).toHaveLength(1);
    expect(p.tracks[0].pattern.steps.every((s) => !s)).toBe(true);
  });
});

describe('D4: changes to the model keep the generated code in sync', () => {
  it('updates the code when a track pattern changes', () => {
    const { result } = renderHook(() => useProject());
    const id = result.current.project.tracks[0].id;
    act(() => result.current.updateTrack(id, { pattern: { steps: [true, false, true, false] } }));
    expect(result.current.project.tracks[0].pattern.steps).toEqual([true, false, true, false]);
    expect(result.current.code).toBe('setcpm(30)\ns("bd ~ bd ~")');
  });

  it('F9: changing a kick track to a snare updates the sound identifier', () => {
    const { result } = renderHook(() => useProject());
    const id = result.current.project.tracks[0].id;
    act(() => result.current.updateTrack(id, { pattern: { steps: [true] } }));
    expect(result.current.code).toContain('s("bd")');
    act(() => result.current.updateTrack(id, { sound: { kind: 'sample', name: 'sd' } }));
    expect(result.current.project.tracks[0].sound.name).toBe('sd');
    expect(result.current.code).toContain('s("sd")');
    expect(result.current.code).not.toContain('bd');
  });

  it('F10: tempo and effect changes appear in the code', () => {
    const { result } = renderHook(() => useProject());
    const id = result.current.project.tracks[0].id;
    act(() => {
      result.current.setCpm(60);
      result.current.updateTrack(id, { pattern: { steps: [true] }, effects: [{ type: 'lpf', value: 900 }] });
    });
    expect(result.current.code).toBe('setcpm(60)\ns("bd").lpf(900)');
  });

  it('F6: adding a track adds it to the project data and the code', () => {
    const { result } = renderHook(() => useProject());
    act(() => result.current.addTrack({ name: 'Hi-hat', sound: { kind: 'sample', name: 'hh' } }));
    expect(result.current.project.tracks.map((t) => t.name)).toEqual(['Drums', 'Hi-hat']);
    expect(result.current.code).toContain('stack(');
  });

  it('F22: removing a track removes it from the project data and the code', () => {
    const { result } = renderHook(() => useProject());
    act(() => result.current.addTrack({ name: 'Hi-hat', sound: { kind: 'sample', name: 'hh' } }));
    const hh = result.current.project.tracks[1].id;
    act(() => result.current.removeTrack(hh));
    expect(result.current.project.tracks).toHaveLength(1);
    expect(result.current.code).not.toContain('hh');
  });
});
