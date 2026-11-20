import { describe, expect, it } from 'vitest';
import { createTrack, generateCode, patternToMiniNotation, trackToCode, type Project } from '../../src/model';

// Test groups are labeled by the functional requirement (FR) they verify.

describe('FR: generated code is always valid Strudel (prevents broken syntax)', () => {
  it('converts a step grid to mini-notation', () => {
    expect(patternToMiniNotation('bd', { steps: [true, false, true, false] })).toBe('bd ~ bd ~');
  });

  it('produces a rest for an empty pattern', () => {
    expect(patternToMiniNotation('bd', { steps: [] })).toBe('~');
  });

  it('chains effect blocks onto a track', () => {
    const track = createTrack({
      sound: { kind: 'sample', name: 'hh' },
      pattern: { steps: [true, true] },
      effects: [
        { type: 'lpf', value: 800 },
        { type: 'room', value: 0.5 },
      ],
    });
    expect(trackToCode(track)).toBe('s("hh hh").lpf(800).room(0.5)');
  });

  it('clamps out-of-range effect values', () => {
    const track = createTrack({ pattern: { steps: [true] }, effects: [{ type: 'room', value: 5 }] });
    expect(trackToCode(track)).toBe('s("bd").room(1)');
  });
});

describe('FR: multiple tracks are layered', () => {
  const base: Project = { name: 't', cpm: 30, tracks: [] };

  it('outputs silence when there are no tracks', () => {
    expect(generateCode(base)).toBe('setcpm(30)\nsilence');
  });

  it('stacks multiple tracks', () => {
    const project: Project = {
      ...base,
      tracks: [
        createTrack({ pattern: { steps: [true] } }),
        createTrack({ sound: { kind: 'sample', name: 'sd' }, pattern: { steps: [false, true] } }),
      ],
    };
    expect(generateCode(project)).toBe('setcpm(30)\nstack(\n  s("bd"),\n  s("~ sd")\n)');
  });

  it('omits muted tracks', () => {
    const project: Project = { ...base, tracks: [createTrack({ pattern: { steps: [true] }, muted: true })] };
    expect(generateCode(project)).toBe('setcpm(30)\nsilence');
  });
});
