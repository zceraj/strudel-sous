/**
 * Prototype audio engine. Same idea as src/controller/strudelEngine.ts, but it also loads the
 * sample maps strudel.cc uses, which give us drum-machine kits (.bank) and pitched instruments.
 */
type StrudelModule = {
  initStrudel: (options?: unknown) => Promise<unknown> | unknown;
  evaluate: (code: string) => Promise<unknown>;
  hush: () => void;
};

const DOUGH = 'https://raw.githubusercontent.com/felixroos/dough-samples/main';

let strudel: Promise<StrudelModule> | null = null;

function load(): Promise<StrudelModule> {
  strudel ??= (async () => {
    const s = (await import('@strudel/web')) as unknown as StrudelModule;
    await s.initStrudel({
      prebake: async () => {
        const samples = (window as unknown as { samples: (u: string) => Promise<void> }).samples;
        // Dirt first: "sax" exists in both Dirt and VCSL, and the later (pitched VCSL) one should win.
        await samples('github:tidalcycles/dirt-samples'); // default kit, textures, breaks
        await Promise.all([
          samples(`${DOUGH}/tidal-drum-machines.json`), // RolandTR808_bd etc. -> .bank("RolandTR808")
          samples(`${DOUGH}/piano.json`), // "piano"
          samples(`${DOUGH}/vcsl.json`), // marimba, harp, sax, organ_full, ...
        ]);
      },
    });
    return s;
  })();
  return strudel;
}

export async function play(code: string): Promise<void> {
  const s = await load();
  await s.evaluate(code);
}

export function stop(): void {
  void strudel?.then((s) => s.hush());
}
