import { expect, it, vi } from 'vitest';
import {
  createProject,
  createExample,
  createInstrumentTrack,
  createDrumTrack,
  addToSection,
  addSection,
  setPart,
  generateCode,
  INSTRUMENTS,
  reorderTrack,
  type Project,
} from '../../src/model';
import { trackActivity, compositionActivity } from '../../src/model/activity';
import { chordProjection } from '../../src/controller/chordProjection';
import { validateStrudel } from '../helpers/strudelSyntax';
// Node's upstream browser-only Salat entry has no named export; pure projection never constructs it.
// Tonal, mini notation, voicing and pattern queries below are the actual installed implementations.
vi.mock('@kabelsalat/web', () => ({
  SalatRepl: class {
    constructor() {
      throw new Error('Audio/REPL must not initialize during projection');
    }
  },
}));

it('R19: actual Strudel C-major projection includes the right pitches, timing and duration without copying music', async () => {
  const t = createInstrumentTrack('piano', { style: 'hold', bars: 1, chords: [{ degree: 0, start: 0, len: 8 }] });
  const before = JSON.stringify(t),
    notes = await chordProjection(t);
  expect([...new Set(notes.map((n) => n.midi % 12))].sort((a, b) => a - b)).toEqual([0, 4, 7]);
  expect(notes.every((n) => n.step === 0 && n.len === 16)).toBe(true);
  expect(JSON.stringify(t)).toBe(before);
});
it('R19: supported range and sevenths use actual Strudel voicing choices', async () => {
  const t = createInstrumentTrack('piano', {
    style: 'hold',
    bars: 1,
    sevenths: true,
    chords: [{ degree: 0, start: 0, len: 8 }],
  });
  const low = await chordProjection({ ...t, range: 4 }),
    high = await chordProjection({ ...t, range: 6 });
  expect(high.map((n) => n.midi)).toEqual(low.map((n) => n.midi + 24));
  expect(low.map((n) => n.midi % 12)).toContain(11);
});
it('R19: moved/resized/deleted blocks update exact note rectangles', async () => {
  const t = createInstrumentTrack('guitar', { style: 'hold', bars: 1, chords: [{ degree: 0, start: 2, len: 2 }] });
  expect((await chordProjection(t)).every((n) => n.step === 4 && n.len === 4)).toBe(true);
  expect(await chordProjection({ ...t, chords: [] })).toEqual([]);
});
it('R19: arpeggio, rhythmic style and chromatic keys project distinct actual events with no duplicates', async () => {
  for (const style of ['hold', 'beats', 'pop', 'offbeat', 'arp', 'arpud']) {
    const t = createInstrumentTrack('piano', {
      style,
      bars: 1,
      root: 1,
      scale: 'minor',
      chords: [{ degree: 0, start: 0, len: 8 }],
    });
    const notes = await chordProjection(t);
    expect(notes.length).toBeGreaterThan(0);
    expect(new Set(notes.map((n) => [n.midi, n.step, n.len].join(':'))).size).toBe(notes.length);
    if (style === 'arp') expect(notes).toHaveLength(8);
    expect(notes.every((n) => n.step >= 0 && n.step + n.len <= 16)).toBe(true);
  }
});
it('R18: empty, muted, zero-volume and unavailable drums have no invented activity', () => {
  expect(compositionActivity(createProject()).every((x) => x === 0)).toBe(true);
  const p = createExample();
  expect(
    compositionActivity({ ...p, tracks: p.tracks.map((t) => ({ ...t, muted: true })) }).every((x) => x === 0),
  ).toBe(true);
  expect(compositionActivity({ ...p, tracks: p.tracks.map((t) => ({ ...t, volume: 0 })) }).every((x) => x === 0)).toBe(
    true,
  );
  const d = createDrumTrack({ kit: 'AJKPercusyn' });
  d.rows = d.rows.filter((r) => r.piece === 'hh');
  d.rows[0].steps.fill(true);
  expect([...trackActivity(d)].every((x) => x === 0)).toBe(true);
});
it('R18: activity responds to hits, sustained notes, active mode and gain', () => {
  const t = createInstrumentTrack('puretone', {
    bars: 1,
    mode: 'notes',
    notes: [{ midi: 60, step: 4, len: 4 }],
    chords: [{ degree: 0, start: 0, len: 8 }],
  });
  expect([...trackActivity(t)].map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0)).toEqual([4, 5, 6, 7]);
  expect(trackActivity({ ...t, mode: 'chords', style: 'hold' })[0]).toBeGreaterThan(0);
  const p: Project = { ...createProject(), tracks: [t], sections: [], arrangement: [] };
  expect(Math.max(...compositionActivity({ ...p, tracks: [{ ...t, volume: 0.1 }] }))).toBeLessThan(
    Math.max(...compositionActivity(p)),
  );
});
it('R18: section masks, reused occurrences, solo and bounded long songs remain meaningful', () => {
  let p = createExample();
  p = addSection(p, 1);
  const verse = p.arrangement[1];
  expect(compositionActivity(p, verse).every((x) => x === 0)).toBe(true);
  p = setPart(p, verse, p.tracks[0].id, Array(8).fill(true));
  expect(compositionActivity(p, verse).some((x) => x > 0)).toBe(true);
  const drums = { ...p, tracks: p.tracks.map((t, i) => ({ ...t, solo: i === 0 })) };
  expect(compositionActivity(drums, verse)).toEqual(
    compositionActivity({ ...drums, tracks: [drums.tracks[0]] }, verse),
  );
  const long = { ...p, arrangement: Array(128).fill(p.arrangement[0]) };
  expect(compositionActivity(long)).toHaveLength(384);
  expect(compositionActivity(long)).toEqual(compositionActivity(long));
});
it('R22: each empty catalog instrument has valid silent code immediately', () => {
  for (const t of [createDrumTrack(), ...Object.keys(INSTRUMENTS).map((id) => createInstrumentTrack(id))]) {
    let p = { ...createProject(), tracks: [t] };
    p = addToSection(p, p.arrangement[0], t.id);
    const code = generateCode(p);
    expect(code).toContain('"~"');
    expect(code).toContain(t.type === 'drums' ? '.bank(' : '.s(');
    validateStrudel(code);
  }
});
it('R22: empty mappings keep effects, tone/order, mute/solo and participation while remaining silent', () => {
  const a = createInstrumentTrack('guitar', { tone: 2 }),
    b = createInstrumentTrack('synthbass', { fm: 2, vibrato: 3 });
  const p = { ...createProject(), tracks: [a, b], sections: [], arrangement: [] };
  expect(generateCode(p)).toContain('note("~").s("gtr:2")');
  expect(generateCode(p)).toContain('.fm(2).vib(3)');
  expect(generateCode({ ...p, tracks: [{ ...a, muted: true }, b] })).not.toContain('gtr');
  expect(generateCode({ ...p, tracks: [{ ...a, solo: true }, b] })).not.toContain('sawtooth');
});
it('R23: absolute moves preserve every track object, nested music and section references', () => {
  const p = createExample(),
    id = p.tracks[0].id,
    moved = reorderTrack(p, id, 2);
  expect(moved.tracks.map((t) => t.id)).toEqual([p.tracks[1].id, p.tracks[2].id, id]);
  expect(moved.tracks[2]).toBe(p.tracks[0]);
  expect(moved.sections).toBe(p.sections);
  expect(generateCode(moved).indexOf('Warm bass')).toBeLessThan(generateCode(moved).indexOf('Pocket drums'));
  expect(reorderTrack(p, id, 0)).toBe(p);
  expect(reorderTrack(p, id, 9)).toBe(p);
  expect(reorderTrack(p, 'missing', 1)).toBe(p);
});
