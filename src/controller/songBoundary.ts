/**
 * One-shot song-boundary tracking. Keeps scheduler look-ahead distinct from audible playback when switching Repeat on or off.
 */
import type { SeekHap, SeekSpan } from './seekPattern';

// The existing engine owns one scheduler. Its query horizon can be ahead of audible time.
let bars: number | null = null;
let queriedThrough = 0;
let end: number | null = null;
const epsilon = 1e-9;

/** Updates the next stop boundary in bar/cycle units. If the scheduler has queried past a boundary, move the stop to a future cycle rather than skipping scheduled first-bar events. */
export function updateSongBoundary(length: number, at: number, repeat: boolean): void {
  // A queried boundary is committed. Previously skipped first-bar events cannot be replayed.
  if (bars === length && end !== null && (!repeat || queriedThrough > end + epsilon)) return;
  bars = length;
  if (repeat) {
    end = null;
    return;
  }
  const next = (Math.floor(at / length) + 1) * length;
  end = queriedThrough > next + epsilon ? Math.ceil((queriedThrough - epsilon) / length) * length : next;
}

/** Forgets the previous song boundary and scheduler horizon before a fresh start or seek. */
export function resetSongBoundary(): void {
  bars = null;
  queriedThrough = 0;
  end = null;
}

export const getSongBoundary = () => end;

export interface ScheduledPattern {
  withHaps: (
    change: (haps: SeekHap[], state: { span: SeekSpan; controls: { cyclist?: string } }) => SeekHap[],
  ) => unknown;
}

/** Filters only whole-song scheduled events at or after the end boundary. Section loops and other pattern contexts remain independent. */
export function boundSongPattern(pattern: ScheduledPattern, offset: number) {
  if (bars === null) return pattern;
  return pattern.withHaps((haps, state) => {
    if (state.controls.cyclist !== 'cyclist') return haps;
    queriedThrough = Math.max(queriedThrough, +state.span.end + offset);
    const cutoff = end;
    if (cutoff === null) return haps;
    return haps.filter((hap) => !hap.whole || +hap.whole.begin + offset < cutoff - epsilon);
  });
}
