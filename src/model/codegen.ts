import {
  CHORD_BARS,
  CHORD_SETS,
  CHORD_STYLES,
  EIGHTHS_PER_BAR,
  INSTRUMENTS,
  NOTE_NAMES,
  STEPS,
  STEPS_PER_BEAT,
  chordFamily,
  instrumentSound,
  kitCount,
  midiToName,
} from './catalog';
import type { DrumTrack, InstrumentTrack, Note, Project, Track } from './types';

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

/**
 * Piano-roll notes as mini-notation.
 * Only short notes: grouped by beat, chords as "[c4,e4,g4]".
 * Any held note: one lane per voice, "_" holds the note ("c4 _ _" = 3 steps), lanes joined with ",".
 */
export function notesToMini(notes: Note[]): string {
  const name = (m: number) => midiToName(m).toLowerCase();
  if (notes.every((n) => n.len === 1)) {
    return stepsToMini(
      Array.from({ length: STEPS }, (_, step) => {
        const names = notes
          .filter((n) => n.step === step)
          .sort((a, b) => a.midi - b.midi)
          .map((n) => name(n.midi));
        if (names.length === 0) return '~';
        return names.length === 1 ? names[0] : `[${names.join(',')}]`;
      }),
    );
  }
  const lanes: Array<{ end: number; tokens: string[] }> = [];
  for (const n of [...notes].sort((a, b) => a.step - b.step || a.midi - b.midi)) {
    let lane = lanes.find((l) => l.end <= n.step);
    if (!lane) {
      lane = { end: 0, tokens: Array<string>(STEPS).fill('~') };
      lanes.push(lane);
    }
    lane.tokens[n.step] = name(n.midi);
    for (let k = 1; k < n.len; k++) lane.tokens[n.step + k] = '_';
    lane.end = n.step + n.len;
  }
  return lanes.map((l) => l.tokens.join(' ')).join(', ');
}

/** "C", "Am", "G7", "F^7"... for a chord degree in the track's key. */
export function chordName(t: Pick<InstrumentTrack, 'root' | 'scale' | 'sevenths'>, degree: number): string {
  const set = CHORD_SETS[chordFamily(t.scale)];
  return NOTE_NAMES[(t.root + set.iv[degree]) % 12] + (t.sevenths ? set.q7 : set.q)[degree];
}

/**
 * The chord timeline as one entry per bar inside < >, so each cycle plays the next bar.
 * Each bar uses the coarsest grid that fits: "C" (whole bar), "[C G]" (halves), "[C G Am F]" (beats)
 * or 8 eighths, with "_" to hold. Chords that cross a bar line are split there. Returns null if empty.
 */
export function chordProgression(t: InstrumentTrack): string | null {
  const bars: string[] = [];
  for (let b = 0; b < CHORD_BARS; b++) {
    const lo = b * EIGHTHS_PER_BAR;
    const segs = t.chords
      .map((c) => ({
        degree: c.degree,
        s: Math.max(c.start, lo) - lo,
        e: Math.min(c.start + c.len, lo + EIGHTHS_PER_BAR) - lo,
      }))
      .filter((x) => x.e > x.s)
      .sort((x, y) => x.s - y.s);
    if (segs.length === 0) {
      bars.push('~');
      continue;
    }
    const cuts = segs.flatMap((x) => [x.s, x.e]);
    const slots = [1, 2, 4, 8].find((k) => cuts.every((c) => c % (EIGHTHS_PER_BAR / k) === 0)) ?? 8;
    const unit = EIGHTHS_PER_BAR / slots;
    const tokens = Array<string>(slots).fill('~');
    for (const x of segs) {
      tokens[x.s / unit] = chordName(t, x.degree);
      for (let u = x.s / unit + 1; u < x.e / unit; u++) tokens[u] = '_';
    }
    bars.push(slots === 1 ? tokens[0] : `[${tokens.join(' ')}]`);
  }
  return bars.every((x) => x === '~') ? null : `<${bars.join(' ')}>`;
}

const withGain = (code: string, volume: number) => (volume === 1 ? code : `${code}.gain(${volume})`);

function drumCode(t: DrumTrack): string | null {
  const rows = t.rows
    // Skip empty rows and drums this kit doesn't have (they'd be "sound not found" in Strudel).
    .filter((r) => r.steps.some(Boolean) && kitCount(t.kit, r.piece) > 0)
    .map((r) => stepsToMini(r.steps.map((on) => (on ? (r.variant ? `${r.piece}:${r.variant}` : r.piece) : '~'))));
  if (rows.length === 0) return null;
  // Comma = "play these rows at the same time" in mini-notation.
  let code = `s("${rows.join(', ')}")`;
  if (t.kit) code += `.bank("${t.kit}")`;
  return withGain(code, t.volume);
}

function instrumentCode(t: InstrumentTrack): string | null {
  const inst = INSTRUMENTS[t.instrument];
  let code: string;
  if (t.mode === 'chords') {
    const prog = chordProgression(t);
    if (!prog) return null;
    const style = CHORD_STYLES[t.style];
    const anchor = t.range !== 5 ? `.anchor("c${t.range}")` : '';
    // voicing() turns chord names into notes; struct() sets the rhythm; n() picks notes for arpeggios.
    code = style.arp
      ? `n("${style.pat}").chord("${prog}")${anchor}.voicing()`
      : `chord("${prog}")${style.pat ? `.struct("${style.pat}")` : ''}${anchor}.voicing()`;
  } else {
    if (t.notes.length === 0) return null;
    code = `note("${notesToMini(t.notes)}")`;
  }
  code += `.s("${instrumentSound(t.instrument, t.tone)}")`;
  if (inst.synth) {
    if (t.fm > 0) code += `.fm(${t.fm})`;
    if (t.vibrato > 0) code += `.vib(${t.vibrato}).vibmod(0.3)`;
  }
  return withGain(code, t.volume);
}

/** Strudel code for one track, or null if the track has nothing to play yet. */
export function trackToCode(t: Track): string | null {
  return t.type === 'drums' ? drumCode(t) : instrumentCode(t);
}

export interface CodeLine {
  text: string;
  /** The track this line came from, for highlighting the selected track. */
  trackId?: string;
}

/**
 * The whole program as lines. Muted tracks are left out; if any track is soloed, only soloed tracks play.
 * Several tracks are layered with stack(...), each preceded by a comment with its name.
 */
export function programLines(project: Project): CodeLine[] {
  const anySolo = project.tracks.some((t) => t.solo);
  const parts = project.tracks
    .filter((t) => !t.muted && (!anySolo || t.solo))
    .map((t) => ({ t, code: trackToCode(t) }))
    .filter((p): p is { t: Track; code: string } => p.code !== null);

  const lines: CodeLine[] = [{ text: `setcpm(${project.bpm}/4) // ${project.bpm} BPM, 4 beats per cycle` }];
  if (parts.length === 0) return [...lines, { text: 'silence' }];
  if (parts.length === 1) {
    const [{ t, code }] = parts;
    return [...lines, { text: `// ${t.name}`, trackId: t.id }, { text: code, trackId: t.id }];
  }
  lines.push({ text: 'stack(' });
  parts.forEach(({ t, code }, i) => {
    lines.push({ text: `  // ${t.name}`, trackId: t.id });
    lines.push({ text: `  ${code}${i < parts.length - 1 ? ',' : ''}`, trackId: t.id });
  });
  lines.push({ text: ')' });
  return lines;
}

/** Generate the complete Strudel program for a project. */
export function generateCode(project: Project): string {
  return programLines(project)
    .map((l) => l.text)
    .join('\n');
}
