import { describe, expect, it } from 'vitest';
import { createTrack, generateCode, type Project } from '../../src/model';

const project = (tracks: Project['tracks']): Project => ({ name: 'test', cpm: 30, tracks });

describe('C4: generates valid Strudel code', () => {
  it('turns a step grid into mini-notation', () => {
    const track = createTrack({ pattern: { steps: [true, false, true, false] } });
    expect(generateCode(project([track]))).toBe('setcpm(30)\ns("bd ~ bd ~")');
  });

  it('chains effects and clamps out-of-range values', () => {
    const track = createTrack({
      pattern: { steps: [true] },
      effects: [
        { type: 'lpf', value: 800 },
        { type: 'room', value: 5 },
      ],
    });
    expect(generateCode(project([track]))).toBe('setcpm(30)\ns("bd").lpf(800).room(1)');
  });

  it('layers multiple tracks with stack()', () => {
    const kick = createTrack({ pattern: { steps: [true] } });
    const snare = createTrack({ sound: { kind: 'sample', name: 'sd' }, pattern: { steps: [false, true] } });
    expect(generateCode(project([kick, snare]))).toBe('setcpm(30)\nstack(\n  s("bd"),\n  s("~ sd")\n)');
  });
});
