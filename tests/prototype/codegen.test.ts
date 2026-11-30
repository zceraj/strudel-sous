import { describe, expect, it } from 'vitest';
import { DRUM_KITS, DRUM_PIECES, INSTRUMENTS, SOUNDS, STEPS } from '../../src/prototype/catalog';
import { programLines, programText, stepsToMini, trackCode } from '../../src/prototype/codegen';
import { demoTracks, newDrumTrack, newInstrumentTrack, newSoundsTrack } from '../../src/prototype/factories';
import type { ProtoTrack } from '../../src/prototype/types';
import { validateStrudel } from '../helpers/strudelSyntax';

const at = (...steps: number[]) => Array.from({ length: STEPS }, (_, i) => steps.includes(i));
const program = (tracks: ProtoTrack[], bpm = 120) => programText(programLines(tracks, bpm, STEPS));

describe('stepsToMini groups steps by beat so the code mirrors the grid', () => {
  it('collapses empty beats to a single rest', () => {
    const tokens = at(0).map((on) => (on ? 'bd' : '~'));
    expect(stepsToMini(tokens)).toBe('[bd ~ ~ ~] ~ ~ ~');
  });
});

describe('F7: drum steps produce the matching Strudel pattern', () => {
  it('one row', () => {
    const t = newDrumTrack();
    t.kit = '';
    t.rows = [{ piece: 'bd', variant: 0, steps: at(0, 8) }];
    expect(trackCode(t, STEPS)).toBe('s("[bd ~ ~ ~] ~ [bd ~ ~ ~] ~")');
  });

  it('several rows play together (comma) and empty rows are left out', () => {
    const t = newDrumTrack();
    t.rows[0].steps = at(0); // bd
    t.rows[1].steps = at(4); // sd
    expect(trackCode(t, STEPS)).toBe('s("[bd ~ ~ ~] ~ ~ ~, ~ [sd ~ ~ ~] ~ ~").bank("RolandTR808")');
  });

  it('an empty drum track produces no code', () => {
    expect(trackCode(newDrumTrack(), STEPS)).toBeNull();
  });
});

describe('F8: melodic tracks produce note() patterns', () => {
  it('single notes and chords', () => {
    const t = newInstrumentTrack('piano');
    t.notes = [
      { midi: 60, step: 0 },
      { midi: 64, step: 4 },
      { midi: 67, step: 4 },
    ];
    expect(trackCode(t, STEPS)).toBe('note("[c4 ~ ~ ~] [[e4,g4] ~ ~ ~] ~ ~").s("piano")');
  });

  it('sharps are written the way Strudel expects', () => {
    const t = newInstrumentTrack('piano');
    t.notes = [{ midi: 61, step: 0 }];
    expect(trackCode(t, STEPS)).toContain('c#4');
  });
});

describe('F9: changing the instrument or kit changes the sound identifier', () => {
  it('drum kit -> .bank()', () => {
    const t = newDrumTrack();
    t.rows[0].steps = at(0);
    expect(trackCode(t, STEPS)).toContain('.bank("RolandTR808")');
    expect(trackCode({ ...t, kit: 'RolandTR909' }, STEPS)).toContain('.bank("RolandTR909")');
    expect(trackCode({ ...t, kit: '' }, STEPS)).not.toContain('.bank(');
  });

  it('drum sample variant -> piece:n', () => {
    const t = newDrumTrack();
    t.rows[1] = { piece: 'sd', variant: 2, steps: at(0) };
    expect(trackCode(t, STEPS)).toContain('sd:2');
  });

  it('instrument -> .s()', () => {
    const t = newInstrumentTrack('piano');
    t.notes = [{ midi: 60, step: 0 }];
    expect(trackCode(t, STEPS)).toContain('.s("piano")');
    expect(trackCode({ ...t, instrument: 'marimba' }, STEPS)).toContain('.s("marimba")');
    expect(trackCode({ ...t, instrument: 'synthbass' }, STEPS)).toContain('.s("sawtooth")');
  });

  it('sound and loop tracks', () => {
    const hits = newSoundsTrack('wind');
    hits.steps = at(0);
    hits.variant = 3;
    expect(trackCode(hits, STEPS)).toBe('s("[wind:3 ~ ~ ~] ~ ~ ~")');
    expect(trackCode(newSoundsTrack('breaks125'), STEPS)).toBe('s("breaks125").loopAt(2)');
  });
});

describe('F10: volume, tempo and synth controls appear in the code', () => {
  it('volume -> .gain(), only when not the default', () => {
    const t = newDrumTrack();
    t.rows[0].steps = at(0);
    expect(trackCode(t, STEPS)).not.toContain('.gain(');
    expect(trackCode({ ...t, volume: 0.5 }, STEPS)).toMatch(/\.gain\(0\.5\)$/);
  });

  it('tempo -> setcpm(bpm/4)', () => {
    expect(program([], 96)).toMatch(/^setcpm\(96\/4\)/);
  });

  it('synth FM and vibrato', () => {
    const t = newInstrumentTrack('synthbass');
    t.notes = [{ midi: 36, step: 0 }];
    t.fm = 2;
    t.vibrato = 4;
    expect(trackCode(t, STEPS)).toBe('note("[c2 ~ ~ ~] ~ ~ ~").s("sawtooth").fm(2).vib(4).vibmod(0.3)');
  });

  it('loop length -> .loopAt()', () => {
    expect(trackCode({ ...newSoundsTrack('breaks165'), loopBars: 4 }, STEPS)).toContain('.loopAt(4)');
  });
});

describe('C6: controls that do not apply are not emitted', () => {
  it('sampled instruments ignore synth-only FM/vibrato values', () => {
    const t = newInstrumentTrack('piano');
    t.notes = [{ midi: 60, step: 0 }];
    t.fm = 3;
    t.vibrato = 3;
    expect(trackCode(t, STEPS)).not.toMatch(/\.fm\(|\.vib\(/);
  });
});

describe('F12: mute and solo decide which tracks are in the program', () => {
  const [drums, keys, bass] = demoTracks();

  it('muted tracks are left out', () => {
    const code = program([{ ...drums, muted: true }, keys, bass]);
    expect(code).not.toContain('// Drums');
    expect(code).toContain('// Grand Piano');
    expect(code).toContain('// Synth Bass');
  });

  it('when any track is soloed, only soloed tracks play', () => {
    const code = program([drums, { ...keys, solo: true }, bass]);
    expect(code).toContain('// Grand Piano');
    expect(code).not.toContain('// Drums');
    expect(code).not.toContain('// Synth Bass');
  });

  it('a muted solo track is still silent', () => {
    expect(program([drums, { ...keys, solo: true, muted: true }, bass])).toMatch(/silence$/);
  });
});

describe('F13: code lines are tagged with the track that produced them', () => {
  it('every code line maps back to its track', () => {
    const tracks = demoTracks();
    const lines = programLines(tracks, 110, STEPS);
    for (const t of tracks) expect(lines.filter((l) => l.trackId === t.id)).toHaveLength(2);
  });
});

describe('C4: every supported combination produces valid Strudel code', () => {
  it('every drum kit with every piece it has', () => {
    for (const [kit, pieces] of Object.entries(DRUM_KITS)) {
      const t = newDrumTrack();
      t.kit = kit;
      t.rows = Object.keys(pieces).map((piece, i) => ({ piece, variant: i % 3, steps: at(i % STEPS, 15) }));
      expect(() => validateStrudel(program([t])), kit).not.toThrow();
    }
  });

  it('every drum piece name', () => {
    const t = newDrumTrack();
    t.rows = Object.keys(DRUM_PIECES).map((piece) => ({ piece, variant: 0, steps: at(0, 1, 2, 3) }));
    expect(() => validateStrudel(program([t]))).not.toThrow();
  });

  it('every instrument with notes, chords, FM, vibrato and volume', () => {
    for (const id of Object.keys(INSTRUMENTS)) {
      const t = newInstrumentTrack(id);
      t.notes = [
        { midi: 24, step: 0 },
        { midi: 61, step: 5 },
        { midi: 64, step: 5 },
        { midi: 67, step: 5 },
        { midi: 96, step: 15 },
      ];
      t.fm = 8;
      t.vibrato = 0.5;
      t.volume = 1.5;
      expect(() => validateStrudel(program([t])), id).not.toThrow();
    }
  });

  it('every sound and loop with every variant', () => {
    for (const [id, opt] of Object.entries(SOUNDS)) {
      for (let variant = 0; variant < Math.max(1, opt.variants); variant++) {
        for (const loopBars of [1, 2, 4]) {
          const t = { ...newSoundsTrack(id), variant, loopBars, steps: at(0, 3, 7), volume: 0 };
          expect(() => validateStrudel(program([t])), `${id}:${variant}`).not.toThrow();
        }
      }
    }
  });

  it('several tracks stacked together, plus an empty project', () => {
    const result = validateStrudel(program(demoTracks(), 110));
    expect(result.cpm).toBe(110 / 4);
    expect(result.patterns).toHaveLength(3);
    expect(() => validateStrudel(program([]))).not.toThrow();
  });
});
