/**
 * Thin wrapper around @strudel/web so the rest of the app (and tests) never touch the audio engine
 * directly. The library is loaded lazily on first use, because browsers only allow audio after a
 * user gesture.
 *
 * Sound libraries (the same ones strudel.cc loads):
 * - Dirt-Samples: the default drum kit and the guitar ("gtr")
 * - tidal-drum-machines: every drum machine for .bank("RolandTR808") etc.
 * - piano.json and VCSL: pitched instruments (piano, marimba, harp, sax, organ_full, ...)
 */

/** One sound to play right now (previews when clicking a key, a chord or a drum cell). */
export interface PreviewSound {
  s: string;
  n?: number;
  note?: number;
  gain?: number;
  /** Seconds. */
  duration: number;
}

type StrudelRepl = { scheduler?: { now: () => number } };
type StrudelModule = {
  initStrudel: (options?: unknown) => Promise<StrudelRepl>;
  evaluate: (code: string) => Promise<unknown>;
  hush: () => void;
  superdough: (value: Record<string, unknown>, t: number, duration: number) => Promise<unknown>;
  getAudioContext: () => AudioContext;
};

const DOUGH = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';

let strudel: Promise<StrudelModule> | null = null;
let repl: StrudelRepl | null = null;
let playing = false;

function load(): Promise<StrudelModule> {
  strudel ??= (async () => {
    const s = (await import('@strudel/web')) as unknown as StrudelModule;
    repl = await s.initStrudel({
      prebake: async () => {
        const samples = (window as unknown as { samples: (url: string) => Promise<void> }).samples;
        // Dirt first: "sax" exists in both Dirt and VCSL, and the later (pitched VCSL) one should win.
        await samples('github:tidalcycles/dirt-samples');
        await Promise.all([
          samples(`${DOUGH}/tidal-drum-machines.json`),
          samples(`${DOUGH}/piano.json`),
          samples(`${DOUGH}/vcsl.json`),
        ]);
      },
    });
    return s;
  })();
  return strudel;
}

/** Start (or update) playback with a full Strudel program. */
export async function play(code: string): Promise<void> {
  const s = await load();
  await s.evaluate(code);
  playing = true;
}

export function stop(): void {
  playing = false;
  void strudel?.then((s) => s.hush());
}

/** Current playback position in cycles (1 cycle = 1 bar), or null when stopped or not loaded yet. */
export function getCycle(): number | null {
  if (!playing || !repl?.scheduler) return null;
  return repl.scheduler.now();
}

/** Play a few sounds immediately, outside the pattern. */
export async function preview(sounds: PreviewSound[]): Promise<void> {
  const s = await load();
  const t = s.getAudioContext().currentTime + 0.02;
  for (const { duration, ...value } of sounds) void s.superdough(value, t, duration);
}
