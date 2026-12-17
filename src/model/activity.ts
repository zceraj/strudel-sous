/**
 * Pure activity summaries used to visualize which tracks and time slots contain musical events.
 */
import { kitCount, STEPS_PER_BAR, styleHits } from './catalog';
import { isSong, sectionById } from './song';
import type { Project, Track } from './types';

/** Deterministic event density, not recorded audio amplitude. One value per musical sixteenth. */
export function trackActivity(t: Track): Float32Array {
  const energy = new Float32Array(t.bars * STEPS_PER_BAR);
  const paint = (start: number, len: number, weight: number) => {
    for (let i = Math.max(0, start); i < Math.min(energy.length, start + len); i++)
      energy[i] += weight * (i === start ? 1 : 0.55);
  };
  if (t.type === 'drums') {
    for (const row of t.rows)
      if (kitCount(t.kit, row.piece) > 0)
        row.steps.forEach((hit, i) => {
          if (hit) paint(i, 1, 1);
        });
  } else if (t.mode === 'notes') {
    for (const note of t.notes) paint(note.step, note.len, 1);
  } else if (t.style === 'hold') {
    for (const chord of t.chords) paint(chord.start * 2, chord.len * 2, t.sevenths ? 4 : 3);
  } else {
    for (let bar = 0; bar < t.bars; bar++)
      for (const hit of styleHits(t.style)) {
        const at = bar * 16 + hit.step;
        if (t.chords.some((c) => at >= c.start * 2 && at < (c.start + c.len) * 2))
          paint(at, hit.len, hit.n == null ? (t.sevenths ? 4 : 3) : 1);
      }
  }
  return energy;
}

/** Bounded to 384 peaks; calculation is memoized by the view, never performed on clock ticks. */
export function compositionActivity(p: Project, only?: string, limit = 384): number[] {
  const section = sectionById(p, only);
  const sections = section ? [section] : isSong(p) ? p.arrangement.flatMap((id) => sectionById(p, id) ?? []) : [];
  const bars = sections.length ? sections.reduce((n, s) => n + s.bars, 0) : Math.max(1, ...p.tracks.map((t) => t.bars));
  const steps = bars * 16,
    count = Math.max(1, Math.min(Math.floor(limit), steps));
  const peaks = Array<number>(count).fill(0),
    solo = p.tracks.some((t) => t.solo);
  const tracks = p.tracks
    .filter((t) => !t.muted && (!solo || t.solo) && t.volume > 0)
    .map((t) => ({ t, energy: trackActivity(t) }));
  const scopes = sections.length ? sections : [{ bars, parts: null }];
  let globalBar = 0;
  for (const s of scopes) {
    for (let bar = 0; bar < s.bars; bar++)
      for (let step = 0; step < 16; step++) {
        let density = 0;
        for (const { t, energy } of tracks)
          if (!s.parts || s.parts[t.id]?.[bar]) density += energy[(bar * 16 + step) % energy.length] * t.volume;
        const bin = Math.min(count - 1, Math.floor((((globalBar + bar) * 16 + step) / steps) * count));
        peaks[bin] = Math.max(peaks[bin], 1 - Math.exp(-density / 3));
      }
    globalBar += s.bars;
  }
  return peaks;
}
