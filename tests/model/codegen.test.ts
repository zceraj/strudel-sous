import { describe, expect, it } from 'vitest';
import {
  EFFECT_RANGES,
  createTrack,
  generateCode,
  trackToCode,
  type EffectType,
  type Project,
  type Track,
} from '../../src/model';
import { validateStrudel } from '../helpers/strudelSyntax';

const project = (tracks: Project['tracks'], cpm = 30): Project => ({ name: 'test', cpm, tracks });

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

  it('outputs silence when every track is muted', () => {
    expect(generateCode(project([createTrack({ muted: true })]))).toBe('setcpm(30)\nsilence');
  });

  it('outputs a rest for a track with no steps', () => {
    expect(trackToCode(createTrack({ pattern: { steps: [] } }))).toBe('s("~")');
  });

  // Every supported combination of sound x pattern x effect x track count must pass Strudel's parser.
  const sounds = ['bd', 'sd', 'rim', 'hh', 'oh', 'lt', 'mt', 'ht', 'rd', 'cr'];
  const patterns: boolean[][] = [[], [false], [true], Array(8).fill(false), Array(8).fill(true), [true, false, true]];
  const effects = Object.keys(EFFECT_RANGES) as EffectType[];

  it.each(sounds)('produces parseable code for every pattern and effect on "%s"', (name) => {
    for (const steps of patterns) {
      for (const type of effects) {
        const { min, max } = EFFECT_RANGES[type];
        for (const value of [min - 1, min, (min + max) / 2, max, max + 1]) {
          const t = createTrack({ sound: { kind: 'sample', name }, pattern: { steps }, effects: [{ type, value }] });
          expect(() => validateStrudel(generateCode(project([t])))).not.toThrow();
        }
      }
    }
  });

  it('produces parseable code with all effects stacked on many tracks', () => {
    const tracks = sounds.map((name) =>
      createTrack({
        sound: { kind: 'sample', name },
        pattern: { steps: [true, false, true, true] },
        effects: effects.map((type) => ({ type, value: EFFECT_RANGES[type].default })),
      }),
    );
    const result = validateStrudel(generateCode(project(tracks, 55)));
    expect(result.cpm).toBe(55);
    expect(result.patterns).toHaveLength(sounds.length);
  });

  it('the validator rejects broken code (sanity check)', () => {
    expect(() => validateStrudel('s("bd [~ sd")')).toThrow();
    expect(() => validateStrudel('s("bd").notARealMethod(1)')).toThrow(/Unsupported/);
    expect(() => validateStrudel('s("bd"')).toThrow();
  });
});

describe('F9: changing the sound changes the sound identifier in the code', () => {
  it('kick -> snare', () => {
    const kick = createTrack({ pattern: { steps: [true, false] } });
    const snare: Track = { ...kick, sound: { kind: 'sample', name: 'sd' } };
    expect(trackToCode(kick)).toBe('s("bd ~")');
    expect(trackToCode(snare)).toBe('s("sd ~")');
  });
});

describe('F10: parameter changes appear in the generated expression', () => {
  it('tempo', () => {
    expect(generateCode(project([createTrack()], 72))).toMatch(/^setcpm\(72\)/);
  });

  it.each([
    ['gain', 0.6, '.gain(0.6)'],
    ['lpf', 1200, '.lpf(1200)'],
    ['room', 0.4, '.room(0.4)'],
    ['delay', 0.25, '.delay(0.25)'],
  ] as const)('%s = %s', (type, value, expected) => {
    const t = createTrack({ pattern: { steps: [true] }, effects: [{ type, value }] });
    expect(trackToCode(t)).toBe(`s("bd")${expected}`);
  });

  it('keeps effects in the order the user added them', () => {
    const t = createTrack({
      pattern: { steps: [true] },
      effects: [
        { type: 'room', value: 0.5 },
        { type: 'gain', value: 1.5 },
      ],
    });
    expect(trackToCode(t)).toBe('s("bd").room(0.5).gain(1.5)');
  });
});
