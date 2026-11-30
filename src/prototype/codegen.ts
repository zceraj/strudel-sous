import { DRUM_KITS, INSTRUMENTS, SOUNDS, STEPS_PER_BEAT, midiToName } from './catalog';
import type { DrumTrack, InstrumentTrack, ProtoTrack, SoundsTrack } from './types';

/**
 * Turn one token per step into mini-notation grouped by beat, so the code mirrors the grid:
 * ["bd","~","~","~", "~","~","~","~", ...] -> "[bd ~ ~ ~] ~ ..."
 */
export function stepsToMini(tokens: string[]): string {
  const beats: string[] = [];
  for (let i = 0; i < tokens.length; i += STEPS_PER_BEAT) {
    const beat = tokens.slice(i, i + STEPS_PER_BEAT);
    beats.push(beat.every((t) => t === '~') ? '~' : `[${beat.join(' ')}]`);
  }
  return beats.join(' ');
}

const withGain = (code: string, volume: number) => (volume === 1 ? code : `${code}.gain(${volume})`);

function drumCode(t: DrumTrack): string | null {
  const kit = DRUM_KITS[t.kit] ?? {};
  const rows = t.rows
    // Skip empty rows and pieces this kit doesn't have (they'd be "sound not found" in Strudel).
    .filter((r) => r.steps.some(Boolean) && kit[r.piece])
    .map((r) => stepsToMini(r.steps.map((on) => (on ? (r.variant ? `${r.piece}:${r.variant}` : r.piece) : '~'))));
  if (rows.length === 0) return null;
  // Comma = "play these rows at the same time" in mini-notation.
  let code = `s("${rows.join(', ')}")`;
  if (t.kit) code += `.bank("${t.kit}")`;
  return withGain(code, t.volume);
}

function instrumentCode(t: InstrumentTrack, steps: number): string | null {
  if (t.notes.length === 0) return null;
  const tokens = Array.from({ length: steps }, (_, step) => {
    const names = t.notes
      .filter((n) => n.step === step)
      .sort((a, b) => a.midi - b.midi)
      .map((n) => midiToName(n.midi).toLowerCase());
    if (names.length === 0) return '~';
    return names.length === 1 ? names[0] : `[${names.join(',')}]`; // [c4,e4] = chord
  });
  const inst = INSTRUMENTS[t.instrument];
  let code = `note("${stepsToMini(tokens)}").s("${inst.sound}")`;
  if (inst.source === 'synth') {
    if (t.fm > 0) code += `.fm(${t.fm})`;
    if (t.vibrato > 0) code += `.vib(${t.vibrato}).vibmod(0.3)`;
  }
  return withGain(code, t.volume);
}

function soundsCode(t: SoundsTrack): string | null {
  const opt = SOUNDS[t.sound];
  const name = t.variant ? `${opt.sound}:${t.variant}` : opt.sound;
  if (opt.mode === 'loop') {
    // loopAt stretches the sample to last exactly N cycles, so it stays in time with the tempo.
    return withGain(`s("${name}").loopAt(${t.loopBars})`, t.volume);
  }
  if (!t.steps.some(Boolean)) return null;
  return withGain(`s("${stepsToMini(t.steps.map((on) => (on ? name : '~')))}")`, t.volume);
}

export function trackCode(t: ProtoTrack, steps: number): string | null {
  if (t.type === 'drums') return drumCode(t);
  if (t.type === 'instrument') return instrumentCode(t, steps);
  return soundsCode(t);
}

export interface CodeLine {
  text: string;
  trackId?: string;
}

/** Whole program as lines, each tagged with the track it came from (for highlighting). */
export function programLines(tracks: ProtoTrack[], bpm: number, steps: number): CodeLine[] {
  const anySolo = tracks.some((t) => t.solo);
  const audible = tracks.filter((t) => !t.muted && (!anySolo || t.solo));
  const parts = audible
    .map((t) => ({ t, code: trackCode(t, steps) }))
    .filter((p): p is { t: ProtoTrack; code: string } => p.code !== null);

  const lines: CodeLine[] = [{ text: `setcpm(${bpm}/4) // ${bpm} BPM, 4 beats per cycle` }];
  if (parts.length === 0) return [...lines, { text: 'silence' }];
  if (parts.length === 1)
    return [
      ...lines,
      { text: `// ${parts[0].t.name}`, trackId: parts[0].t.id },
      { text: parts[0].code, trackId: parts[0].t.id },
    ];
  lines.push({ text: 'stack(' });
  parts.forEach(({ t, code }, i) => {
    lines.push({ text: `  // ${t.name}`, trackId: t.id });
    lines.push({ text: `  ${code}${i < parts.length - 1 ? ',' : ''}`, trackId: t.id });
  });
  lines.push({ text: ')' });
  return lines;
}

export const programText = (lines: CodeLine[]) => lines.map((l) => l.text).join('\n');
