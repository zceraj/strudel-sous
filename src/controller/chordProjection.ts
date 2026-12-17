/**
 * Asynchronously projects chord definitions into individual notes using Strudel pattern evaluation for piano-roll reference and previews.
 */
import { CHORD_STYLES, chordProgression, type InstrumentTrack, type Note } from '../model';

interface Hap {
  whole: { begin: { valueOf(): number }; end: { valueOf(): number } };
  value: { note: number | string };
  hasOnset: () => boolean;
}
interface Pattern {
  chord: (value?: Pattern) => Pattern;
  n: () => Pattern;
  struct: (rhythm: Pattern) => Pattern;
  anchor: (value: string) => Pattern;
  voicing: () => Pattern;
  queryArc: (a: number, b: number) => Hap[];
}
interface Library {
  mini: (s: string) => Pattern;
  noteToMidi: (s: string) => number;
}
export type ChordSource = Pick<InstrumentTrack, 'bars' | 'chords' | 'root' | 'scale' | 'sevenths' | 'range' | 'style'>;
let library: Promise<Library> | undefined;
async function load(): Promise<Library> {
  library ??= (async () => {
    // Only pattern construction/querying: no REPL, AudioContext, evaluation or scheduler changes.
    // @ts-expect-error Upstream JS entry point has no TypeScript declarations.
    const coreRequest = import('@strudel/core');
    // @ts-expect-error Upstream JS entry point has no TypeScript declarations.
    const miniRequest = import('@strudel/mini');
    const [core, mini] = await Promise.all([coreRequest, miniRequest]);
    // @ts-expect-error Upstream JS entry point has no TypeScript declarations.
    await import('@strudel/tonal');
    return { mini: mini.mini, noteToMidi: core.noteToMidi } as Library;
  })().catch((e) => {
    library = undefined;
    throw e;
  });
  return library;
}

/** Query precisely the same mini notation, rhythm and .voicing() path as codegen, without audio. */
export async function chordProjection(t: ChordSource): Promise<Note[]> {
  const progression = chordProgression(t);
  if (!progression) return [];
  const s = await load(),
    style = CHORD_STYLES[t.style];
  let pattern = style.arp ? s.mini(style.pat!).n().chord(s.mini(progression)) : s.mini(progression).chord();
  if (!style.arp && style.pat) pattern = pattern.struct(s.mini(style.pat));
  if (t.range !== 5) pattern = pattern.anchor('c' + t.range);
  pattern = pattern.voicing();
  const unique = new Map<string, Note>();
  for (const hap of pattern.queryArc(0, t.bars)) {
    if (!hap.hasOnset()) continue;
    const midi = typeof hap.value.note === 'number' ? hap.value.note : s.noteToMidi(hap.value.note);
    const step = Math.round(+hap.whole.begin * 16),
      len = Math.round((+hap.whole.end - +hap.whole.begin) * 16);
    if (!Number.isFinite(midi) || len <= 0) continue;
    const note = { midi, step, len: Math.min(len, t.bars * 16 - step) };
    unique.set([note.midi, note.step, note.len].join(':'), note);
  }
  return [...unique.values()].sort((a, b) => a.step - b.step || a.midi - b.midi);
}
