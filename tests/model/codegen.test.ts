import { describe, expect, it } from 'vitest';
import {
  CHORD_STYLES,
  DRUM_KITS,
  DRUM_PIECES,
  INSTRUMENTS,
  STEPS,
  chordProgression,
  createDrumTrack,
  createInstrumentTrack,
  generateCode,
  notesToMini,
  stepsToMini,
  trackToCode,
  type ChordBlock,
  type Project,
  type Track,
} from '../../src/model';
import { validateStrudel } from '../helpers/strudelSyntax';

const project = (tracks: Track[], bpm = 120): Project => ({ name: 'test', bpm, tracks });
const at = (...steps: number[]) => Array.from({ length: STEPS }, (_, i) => steps.includes(i));
const blocks = (list: Array<[number, number, number]>): ChordBlock[] =>
  list.map(([degree, start, len]) => ({ degree, start, len }));

describe('C4: drum code mirrors the grid', () => {
  it('groups steps by beat and collapses silent beats', () => {
    expect(stepsToMini(at(0, 4).map((on) => (on ? 'bd' : '~')))).toBe('[bd ~ ~ ~] [bd ~ ~ ~] ~ ~');
  });

  it('layers rows with commas, adds the sample number and the kit', () => {
    const t = createDrumTrack({ kit: 'RolandTR909' });
    t.rows[0].steps = at(0);
    t.rows[1] = { ...t.rows[1], variant: 2, steps: at(4) };
    expect(trackToCode(t)).toBe('s("[bd ~ ~ ~] ~ ~ ~, ~ [sd:2 ~ ~ ~] ~ ~").bank("RolandTR909")');
  });

  it('leaves out drums the kit does not have, and empty rows', () => {
    const t = createDrumTrack({ kit: '' }); // the default kit has no open hi-hat
    t.rows[3].steps = at(0); // oh
    expect(trackToCode(t)).toBeNull();
  });

  it('adds .gain() only when the volume is not 1', () => {
    const t = createDrumTrack({ volume: 0.5 });
    t.rows[0].steps = at(0);
    expect(trackToCode(t)).toBe('s("[bd ~ ~ ~] ~ ~ ~").bank("RolandTR808").gain(0.5)');
  });
});

describe('C4: notes code', () => {
  it('writes notes in the same column as a chord', () => {
    const notes = [60, 64, 67].map((midi) => ({ midi, step: 0, len: 1 }));
    expect(notesToMini(notes)).toBe('[[c4,e4,g4] ~ ~ ~] ~ ~ ~');
  });

  it('holds longer notes with "_" and splits overlapping notes into lanes', () => {
    const notes = [
      { midi: 48, step: 0, len: 3 },
      { midi: 52, step: 2, len: 2 },
    ];
    expect(notesToMini(notes)).toBe('c3 _ _ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~, ~ ~ e3 _ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~');
  });

  it('adds the guitar tone as a sample number and synth controls only for synths', () => {
    const gtr = createInstrumentTrack('guitar', {
      mode: 'notes',
      tone: 2,
      fm: 3,
      notes: [{ midi: 60, step: 0, len: 1 }],
    });
    expect(trackToCode(gtr)).toBe('note("[c4 ~ ~ ~] ~ ~ ~").s("gtr:2")');
    const bass = createInstrumentTrack('synthbass', { fm: 3, vibrato: 4, notes: [{ midi: 36, step: 0, len: 1 }] });
    expect(trackToCode(bass)).toBe('note("[c2 ~ ~ ~] ~ ~ ~").s("sawtooth").fm(3).vib(4).vibmod(0.3)');
  });
});

describe('C4: chord code', () => {
  const piano = (chords: ChordBlock[], extra = {}) => createInstrumentTrack('piano', { chords, ...extra });

  it('writes one chord per bar inside < >', () => {
    expect(
      chordProgression(
        piano(
          blocks([
            [0, 0, 8],
            [4, 8, 8],
            [5, 16, 8],
            [3, 24, 8],
          ]),
        ),
      ),
    ).toBe('<C G Am F>');
  });

  it('uses the coarsest grid that fits each bar', () => {
    const t = piano(
      blocks([
        [0, 0, 8],
        [4, 8, 8],
        [5, 16, 4],
        [2, 20, 4],
        [3, 24, 2],
        [4, 26, 6],
      ]),
    );
    expect(chordProgression(t)).toBe('<C G [Am Em] [F G _ _]>');
  });

  it('holds a chord with "_" and rests where there is no chord', () => {
    expect(chordProgression(piano(blocks([[3, 0, 6]])))).toBe('<[F _ _ ~] ~ ~ ~>');
  });

  it('splits a chord that crosses a bar line', () => {
    expect(chordProgression(piano(blocks([[0, 4, 8]])))).toBe('<[~ C] [C ~] ~ ~>');
  });

  it('follows the key and uses 7th chords when asked', () => {
    const t = piano(
      blocks([
        [0, 0, 8],
        [4, 8, 8],
        [5, 16, 8],
        [3, 24, 8],
      ]),
      { root: 7, sevenths: true },
    );
    expect(chordProgression(t)).toBe('<G^7 D7 Em7 C^7>');
    expect(
      chordProgression(
        piano(
          blocks([
            [0, 0, 8],
            [3, 8, 8],
          ]),
          { scale: 'minor', root: 9 },
        ),
      ),
    ).toBe('<Am Em ~ ~>');
  });

  it('writes the play style and range', () => {
    const chords = blocks([[0, 0, 8]]);
    expect(trackToCode(piano(chords, { style: 'hold' }))).toBe('chord("<C ~ ~ ~>").voicing().s("piano")');
    expect(trackToCode(piano(chords))).toBe('chord("<C ~ ~ ~>").struct("x x x x").voicing().s("piano")');
    expect(trackToCode(piano(chords, { style: 'arp', range: 4 }))).toBe(
      'n("0 1 2 3 4 5 6 7").chord("<C ~ ~ ~>").anchor("c4").voicing().s("piano")',
    );
  });

  it('a track with no chords plays nothing', () => {
    expect(trackToCode(piano([]))).toBeNull();
  });
});

describe('C4: the whole program', () => {
  it('outputs silence for an empty project', () => {
    expect(generateCode(project([]))).toBe('setcpm(120/4) // 120 BPM, 4 beats per cycle\nsilence');
  });

  it('layers tracks with stack() and a comment per track', () => {
    const d = createDrumTrack();
    d.rows[0].steps = at(0);
    const p = createInstrumentTrack('piano', { chords: blocks([[0, 0, 8]]) });
    expect(generateCode(project([d, p]))).toBe(
      [
        'setcpm(120/4) // 120 BPM, 4 beats per cycle',
        'stack(',
        '  // Drums',
        '  s("[bd ~ ~ ~] ~ ~ ~").bank("RolandTR808"),',
        '  // Grand Piano',
        '  chord("<C ~ ~ ~>").struct("x x x x").voicing().s("piano")',
        ')',
      ].join('\n'),
    );
  });

  it('F12: muted tracks are left out, and soloed tracks play alone', () => {
    const a = createInstrumentTrack('piano', { chords: blocks([[0, 0, 8]]) });
    const b = createInstrumentTrack('harp', { chords: blocks([[3, 0, 8]]), solo: true });
    expect(generateCode(project([a, b]))).not.toContain('piano');
    expect(generateCode(project([{ ...a }, { ...b, solo: false, muted: true }]))).not.toContain('harp');
  });
});

describe('C4 / C6: every option produces code Strudel can parse, using only supported features', () => {
  const ok = (tracks: Track[]) => expect(() => validateStrudel(generateCode(project(tracks)))).not.toThrow();

  it.each(Object.keys(DRUM_KITS).map((k) => [k || 'default']))('every drum and sample number in kit %s', (label) => {
    const kit = label === 'default' ? '' : label;
    const t = createDrumTrack({
      kit,
      rows: Object.entries(DRUM_KITS[kit]).map(([piece, count]) => ({
        piece,
        variant: (count ?? 1) - 1,
        steps: at(0, 5, 10),
      })),
    });
    expect(Object.keys(DRUM_PIECES)).toEqual(expect.arrayContaining(t.rows.map((r) => r.piece)));
    ok([t, createDrumTrack({ volume: 1.2, rows: [{ piece: 'bd', variant: 0, steps: at(3) }] })]);
  });

  it.each(Object.keys(INSTRUMENTS))('instrument %s in notes and every chord style, key and range', (id) => {
    const notes = [
      { midi: 60, step: 0, len: 1 },
      { midi: 64, step: 0, len: 3 },
      { midi: 61, step: 8, len: 8 },
    ];
    ok([createInstrumentTrack(id, { mode: 'notes', notes, tone: 1, fm: 2, vibrato: 3, volume: 0.7 })]);
    for (const style of Object.keys(CHORD_STYLES)) {
      for (const [root, scale, sevenths, range] of [
        [0, 'major', false, 5],
        [6, 'minor', true, 4],
        [10, 'blues', true, 6],
      ] as const) {
        const chords = blocks([
          [0, 0, 3],
          [5, 3, 5],
          [1, 8, 1],
          [4, 9, 11],
          [2, 28, 4],
        ]);
        ok([createInstrumentTrack(id, { chords, style, root, scale, sevenths, range }), createDrumTrack()]);
      }
    }
  });
});
