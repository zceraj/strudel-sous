import { beforeEach, expect, it } from 'vitest';
import {
  boundSongPattern,
  getSongBoundary,
  resetSongBoundary,
  updateSongBoundary,
} from '../../src/controller/songBoundary';
import type { SeekHap } from '../../src/controller/seekPattern';

beforeEach(resetSongBoundary);

function queryAt(offset: number) {
  return boundSongPattern({ withHaps: (filter) => filter }, offset) as (
    events: SeekHap[],
    state: { span: { begin: number; end: number }; controls: { cyclist?: string } },
  ) => SeekHap[];
}

function event(begin: number, end: number): SeekHap {
  const span = { begin, end };
  return {
    whole: span,
    part: span,
    withSpan: () => {
      throw new Error('Boundary must preserve the original event');
    },
  };
}

it('R25 keeps final onsets and blocks wrapped onsets from a shifted scheduler query', () => {
  updateSongBoundary(2, 1.5, false);
  const query = queryAt(1.5),
    last = event(0.4375, 0.5),
    wrapped = event(0.5, 0.5625);
  const state = { span: { begin: 0.4, end: 0.6 }, controls: {} };
  expect(query([last, wrapped], state)).toEqual([last, wrapped]);
  expect(query([last, wrapped], { ...state, controls: { cyclist: 'cyclist' } })).toEqual([last]);
  updateSongBoundary(2, 1.99, true);
  expect(getSongBoundary()).toBe(2);
});

it('R25 enables repeating before the cutoff is queried and chooses the next uncommitted end when switched off', () => {
  updateSongBoundary(2, 0, false);
  const query = queryAt(0);
  query([], { span: { begin: 1.9, end: 2 }, controls: { cyclist: 'cyclist' } });
  updateSongBoundary(2, 1.95, true);
  expect(getSongBoundary()).toBeNull();
  query([], { span: { begin: 2, end: 2.1 }, controls: { cyclist: 'cyclist' } });
  updateSongBoundary(2, 1.99, false);
  expect(getSongBoundary()).toBe(4);
  updateSongBoundary(2, 4.01, false);
  expect(getSongBoundary()).toBe(4);
  resetSongBoundary();
  updateSongBoundary(2, 0.5, false);
  expect(getSongBoundary()).toBe(2);
});
