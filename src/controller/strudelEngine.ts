/**
 * Thin wrapper around @strudel/web so the rest of the app (and tests) never
 * touch the audio engine directly. The library is loaded lazily on first play,
 * because browsers only allow audio after a user gesture.
 */

type StrudelModule = {
  initStrudel: (options?: unknown) => Promise<unknown> | unknown;
  evaluate: (code: string) => Promise<unknown>;
  hush: () => void;
};

let strudel: StrudelModule | null = null;

async function load(): Promise<StrudelModule> {
  if (!strudel) {
    strudel = (await import('@strudel/web')) as unknown as StrudelModule;
    await strudel.initStrudel({
      // Load the default drum samples so "bd", "sd", "hh" etc. work.
      prebake: () =>
        (window as unknown as { samples: (u: string) => Promise<void> }).samples('github:tidalcycles/dirt-samples'),
    });
  }
  return strudel;
}

export async function play(code: string): Promise<void> {
  const s = await load();
  await s.evaluate(code);
}

export function stop(): void {
  strudel?.hush();
}
