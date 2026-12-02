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
  setAudioContext: (ctx: AudioContext) => AudioContext;
};

const DOUGH = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';

let strudel: Promise<StrudelModule> | null = null;
let repl: StrudelRepl | null = null;
let playing = false;
let ctx: AudioContext | null = null;

/**
 * Phones (iOS Safari especially) only allow audio from a context that is created or resumed
 * synchronously inside the tap handler. Strudel creates its own context much later (after loading
 * the library and samples), which phones leave "suspended", so nothing is heard. So we create the
 * context here, call this at the very start of play() and preview() before any `await`, and hand
 * the same context to Strudel in load().
 */
function unlockAudio(): void {
  if (!ctx) {
    ctx = new AudioContext();
    // iOS: play through the silent switch, like a music app, instead of as a "ringer" sound.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
  }
  // Every time: phones also suspend audio after a call, locking the screen or switching apps.
  void ctx.resume().catch(() => {});
  if (ctx.state !== 'running') {
    // Older iOS needs a sound started in the gesture too; a one-sample silent buffer is enough.
    const src = ctx.createBufferSource();
    src.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    src.connect(ctx.destination);
    src.start();
  }
}

function load(): Promise<StrudelModule> {
  strudel ??= (async () => {
    const s = (await import('@strudel/web')) as unknown as StrudelModule;
    if (ctx) s.setAudioContext(ctx);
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
  unlockAudio();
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
  unlockAudio();
  const s = await load();
  const t = s.getAudioContext().currentTime + 0.02;
  for (const { duration, ...value } of sounds) void s.superdough(value, t, duration);
}
