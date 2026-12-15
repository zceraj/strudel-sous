import type { SeekHap, SeekSpan } from './seekPattern';

// The existing engine owns one scheduler. Its query horizon can be ahead of audible time.
let bars: number | null = null;
let queriedThrough = 0;
let end: number | null = null;
const epsilon = 1e-9;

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
