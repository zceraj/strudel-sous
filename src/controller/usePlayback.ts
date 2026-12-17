/**
 * React transport hook. Owns ephemeral playback, Repeat, seeking, async cancellation, and position polling without entering undo history.
 */
import { useEffect, useRef, useState } from 'react';
import type { PlayPosition } from '../model';
import { getCycle, play, stop } from './strudelEngine';
import { getSongBoundary, resetSongBoundary, updateSongBoundary } from './songBoundary';
import { seekCycle, wrapCycle } from './transport';

export type { PlayPosition };
const message = (e: unknown) =>
  'Could not play: ' +
  (e instanceof Error ? e.message : String(e)) +
  '. Check your connection, then press Play to retry.';
interface Scope {
  bars: number;
  key: string;
}

/** One transport. Cursor/seek/follow state is ephemeral and never enters composition/history. */
export function usePlayback(
  code: string,
  locate: (cycle: number) => PlayPosition,
  scope: Scope = { bars: 8, key: 'song' },
) {
  const [playing, setPlaying] = useState(false),
    [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null),
    [position, setPosition] = useState<PlayPosition | null>(null);
  const [cycle, setCycle] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [completed, setCompleted] = useState(false);
  const repeatRef = useRef(false);
  const request = useRef(0),
    active = useRef(false),
    running = useRef(false),
    cursor = useRef(0);
  const lastPlayed = useRef<string | null>(null),
    locateRef = useRef(locate),
    codeRef = useRef(code),
    scopeRef = useRef(scope);
  const previousScope = useRef(scope.key);
  const seekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  locateRef.current = locate;
  codeRef.current = code;
  scopeRef.current = scope;
  const storeCursor = (next: number) => {
    const wrapped = wrapCycle(next, scopeRef.current.bars);
    cursor.current = next;
    setCycle(wrapped);
  };
  const run = async (next: string, startAt?: number) => {
    const token = ++request.current;
    lastPlayed.current = next;
    setError(null);
    setLoading(true);
    if (startAt != null) {
      resetSongBoundary();
      if (scopeRef.current.key === 'song') updateSongBoundary(scopeRef.current.bars, startAt, repeatRef.current);
    }
    try {
      if (startAt == null) await play(next);
      else await play(next, startAt);
      if (token === request.current && active.current) {
        running.current = true;
        setPlaying(true);
      }
    } catch (e) {
      if (token !== request.current) return;
      active.current = false;
      running.current = false;
      lastPlayed.current = null;
      setPlaying(false);
      stop();
      setPosition(null);
      setError(message(e));
    } finally {
      if (token === request.current) setLoading(false);
    }
  };
  const runRef = useRef(run);
  runRef.current = run;
  const start = () => {
    clearTimeout(seekTimer.current);
    if (completed) {
      cursor.current = 0;
      setCompleted(false);
      setCycle(0);
    }
    active.current = true;
    void runRef.current(codeRef.current, cursor.current);
  };
  const halt = (finished = false) => {
    const actual = getCycle();
    if (finished) {
      cursor.current = 0;
      setCycle(scopeRef.current.bars);
      setCompleted(true);
    } else if (actual != null && Number.isFinite(actual)) storeCursor(actual);
    ++request.current;
    clearTimeout(seekTimer.current);
    active.current = false;
    running.current = false;
    lastPlayed.current = null;
    stop();
    setPlaying(false);
    setLoading(false);
    setPosition(null);
  };
  const haltRef = useRef(halt);
  haltRef.current = halt;
  const toggleRepeat = () => {
    const next = !repeatRef.current;
    repeatRef.current = next;
    setRepeat(next);
    if (active.current && scopeRef.current.key === 'song')
      updateSongBoundary(scopeRef.current.bars, getCycle() ?? cursor.current, next);
  };
  const seek = (target: number) => {
    const at = seekCycle(target, scopeRef.current.bars);
    storeCursor(at);
    setCompleted(false);
    setError(null);
    clearTimeout(seekTimer.current);
    if (!active.current) return;
    // Invalidate immediately, not only when the scrub settles. Old scheduled audio is disconnected.
    ++request.current;
    running.current = false;
    stop();
    setPlaying(false);
    setPosition(null);
    setLoading(true);
    seekTimer.current = setTimeout(() => {
      if (active.current) void runRef.current(codeRef.current, at);
    }, 45);
  };
  useEffect(() => {
    const changed = previousScope.current !== scope.key;
    previousScope.current = scope.key;
    if (changed) {
      ++request.current;
      clearTimeout(seekTimer.current);
      running.current = false;
      stop();
      cursor.current = 0;
      setCycle(0);
      setCompleted(false);
      setPosition(null);
      setPlaying(false);
      if (active.current) void runRef.current(code, 0);
      else setLoading(false);
      return;
    }
    if (!active.current) {
      const at = completed ? scope.bars : wrapCycle(cursor.current, scope.bars);
      setCycle(at);
      return;
    }
    if (scope.key === 'song') updateSongBoundary(scope.bars, getCycle() ?? cursor.current, repeatRef.current);
    if (code === lastPlayed.current) return;
    const timer = setTimeout(() => {
      if (active.current) void runRef.current(code, running.current ? undefined : cursor.current);
    }, 150);
    return () => clearTimeout(timer);
  }, [code, scope.key, scope.bars, completed]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (!active.current || !running.current) return;
      const actual = getCycle();
      if (actual == null || !Number.isFinite(actual) || actual < 0) return;
      const end = getSongBoundary();
      if (end !== null && actual >= end) {
        haltRef.current(true);
        return;
      }
      const wrapped = wrapCycle(actual, scopeRef.current.bars);
      cursor.current = actual;
      setCycle(wrapped);
      const next = locateRef.current(actual);
      setPosition((old) => (old && JSON.stringify(old) === JSON.stringify(next) ? old : next));
    }, 30);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    const lifetimeRequest = request; // Numeric intent token, shared with every pending operation.
    const fail = (event: Event) => setError(message((event as CustomEvent<unknown>).detail));
    window.addEventListener('strudel-sous:audio-error', fail);
    return () => {
      window.removeEventListener('strudel-sous:audio-error', fail);
      ++lifetimeRequest.current;
      clearTimeout(seekTimer.current);
      active.current = false;
      running.current = false;
      stop();
    };
  }, []);
  return {
    playing,
    loading,
    error,
    position: playing ? position : null,
    cycle,
    start,
    stop: () => halt(),
    seek,
    repeat,
    toggleRepeat,
    completed,
  };
}
