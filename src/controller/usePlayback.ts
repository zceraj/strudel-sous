import { useEffect, useRef, useState } from 'react';
import { CHORD_BARS, STEPS } from '../model';
import { getCycle, play, stop } from './strudelEngine';

export interface PlayPosition {
  /** Sixteenth-note step within the bar (0–15). */
  step: number;
  /** Bar of the 4-bar chord timeline (0–3). */
  bar: number;
}

const message = (e: unknown) =>
  `Couldn't play: ${e instanceof Error ? e.message : String(e)}. Check your internet connection and press Play again.`;

/** Play / Stop, live updates while playing, and the playhead position read from Strudel's scheduler. */
export function usePlayback(code: string) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState<PlayPosition | null>(null);
  const lastPlayed = useRef<string | null>(null);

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
      const step = Math.floor((cycle % 1) * STEPS);
      const bar = Math.floor(cycle) % CHORD_BARS;
      setPosition((p) => (p && p.step === step && p.bar === bar ? p : { step, bar }));
    }, 30);
    return () => clearInterval(id);
  }, [playing]);

  return { playing, error, position, start, stop: halt };
}
