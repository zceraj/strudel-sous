import { useEffect, useRef, useState } from 'react';
import type { PlayPosition } from '../model';
import { getCycle, play, stop } from './strudelEngine';

export type { PlayPosition };

const message = (e: unknown) =>
  `Couldn't play: ${e instanceof Error ? e.message : String(e)}. Check your internet connection and press Play again.`;

/**
 * Play / Stop, live updates while playing, and the playhead position read from Strudel's scheduler.
 * `locate` turns Strudel's cycle count into a position (it depends on the song, so it is passed in).
 */
export function usePlayback(code: string, locate: (cycle: number) => PlayPosition) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState<PlayPosition | null>(null);
  const lastPlayed = useRef<string | null>(null);
  const locateRef = useRef(locate);
  locateRef.current = locate;

  const start = async () => {
    setError(null);
    try {
      lastPlayed.current = code;
      await play(code);
      setPlaying(true);
    } catch (e) {
      lastPlayed.current = null;
      setError(message(e));
    }
  };

  const halt = () => {
    stop();
    lastPlayed.current = null;
    setPlaying(false);
  };

  // While playing, re-send the code whenever it changes so edits are heard right away.
  useEffect(() => {
    if (!playing || code === lastPlayed.current) return;
    const id = setTimeout(() => {
      lastPlayed.current = code;
      play(code).catch((e) => setError(message(e)));
    }, 150);
    return () => clearTimeout(id);
  }, [code, playing]);

  // Poll the scheduler for the playhead.
  useEffect(() => {
    if (!playing) {
      setPosition(null);
      return;
    }
    const id = setInterval(() => {
      const cycle = getCycle();
      if (cycle == null || cycle < 0) return;
      const next = locateRef.current(cycle);
      setPosition((p) => (p && JSON.stringify(p) === JSON.stringify(next) ? p : next));
    }, 30);
    return () => clearInterval(id);
  }, [playing]);

  return { playing, error, position, start, stop: halt };
}
