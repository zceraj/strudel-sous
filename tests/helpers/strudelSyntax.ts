/**
 * C4 / C6 helper: checks that a generated Strudel program is valid without needing a browser or audio.
 *
 * 1. The program must be valid JavaScript (it is run inside `new Function`).
 * 2. Every string passed to s() / note() is parsed with Strudel's real mini-notation parser (krill),
 *    so unbalanced brackets, bad chords, etc. throw.
 * 3. Only the functions and methods in our supported subset may be called (C6). Anything else throws,
 *    so the generator can't quietly emit Strudel features we haven't documented.
 */
// @ts-expect-error krill-parser.js ships without type declarations
import { parse } from '@strudel/mini/krill-parser.js';

/** Methods our generators are allowed to chain onto a pattern. Keep in sync with the documented feature list. */
export const SUPPORTED_METHODS = [
  's',
  'bank',
  'gain',
  'fm',
  'vib',
  'vibmod',
  'loopAt',
  'lpf',
  'room',
  'delay',
] as const;

export function parseMini(mini: string): void {
  // Strudel's own mini() wraps the string in quotes before handing it to krill.
  parse(`"${mini}"`);
}

export interface ValidatedProgram {
  /** Every mini-notation string the program used. */
  patterns: string[];
  /** Every method called on a pattern, in order. */
  methods: string[];
  cpm: number | null;
}

export function validateStrudel(code: string): ValidatedProgram {
  const result: ValidatedProgram = { patterns: [], methods: [], cpm: null };

  const pattern = (): unknown =>
    new Proxy(
      {},
      {
        get(_t, prop: string) {
          if (!(SUPPORTED_METHODS as readonly string[]).includes(prop)) {
            throw new Error(`Unsupported Strudel method: .${prop}()`);
          }
          return (...args: unknown[]) => {
            result.methods.push(prop);
            if (args.length !== 1) throw new Error(`.${prop}() expects exactly one argument`);
            const [arg] = args;
            if (prop === 's' || prop === 'bank') {
              if (typeof arg !== 'string' || arg === '') throw new Error(`.${prop}() expects a sound name`);
            } else if (typeof arg !== 'number' || !Number.isFinite(arg)) {
              throw new Error(`.${prop}() expects a finite number, got ${String(arg)}`);
            }
            return pattern();
          };
        },
      },
    );

  const fromMini = (mini: unknown) => {
    if (typeof mini !== 'string') throw new Error('Pattern functions expect a mini-notation string');
    parseMini(mini);
    result.patterns.push(mini);
    return pattern();
  };

  const scope = {
    setcpm: (cpm: unknown) => {
      if (typeof cpm !== 'number' || !Number.isFinite(cpm) || cpm <= 0) throw new Error(`Invalid tempo: ${cpm}`);
      result.cpm = cpm;
    },
    s: fromMini,
    note: fromMini,
    stack: (...layers: unknown[]) => {
      if (layers.length < 2) throw new Error('stack() should layer at least two patterns');
      return pattern();
    },
    silence: pattern(),
  };

  new Function(...Object.keys(scope), `"use strict";\n${code}`)(...Object.values(scope));
  return result;
}
