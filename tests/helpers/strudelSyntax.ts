/**
 * C4 / C6 helper: checks that a generated Strudel program is valid without needing a browser or audio.
 *
 * 1. The program must be valid JavaScript (it is run inside `new Function`).
 * 2. Every mini-notation string is parsed with Strudel's real mini-notation parser (krill),
 *    so unbalanced brackets etc. throw. Words inside are checked too: drum names, note names,
 *    chord symbols that Strudel's default voicing dictionary knows, numbers for n().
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
  'chord',
  'struct',
  'anchor',
  'voicing',
] as const;

export function parseMini(mini: string): void {
  // Strudel's own mini() wraps the string in quotes before handing it to krill.
  parse(`"${mini}"`);
}

/** The words in a mini-notation string, without rests, holds and brackets. */
const words = (mini: string) =>
  mini
    .replace(/[<>[\],]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w !== '~' && w !== '_');

const KINDS = {
  /** Sound names, optionally with a sample number: bd, sd:2, gtr:1, organ_full. */
  sound: /^[a-z][a-z0-9_]*(:\d+)?$/,
  /** Note names with an octave: c4, f#3. */
  note: /^[a-g]#?\d$/,
  /** Chord symbols from Strudel's default voicing dictionary: C, Am, G7, Dm7, F^7. */
  chord: /^[A-G]#?(m|7|m7|\^7)?$/,
  /** n() indices and struct() rhythms. */
  index: /^\d+$/,
  rhythm: /^[x~]$/,
} as const;

function checkMini(mini: unknown, kind: keyof typeof KINDS): string {
  if (typeof mini !== 'string') throw new Error('Pattern functions expect a mini-notation string');
  parseMini(mini);
  const bad = (kind === 'rhythm' ? mini.split(/\s+/) : words(mini)).find((w) => !KINDS[kind].test(w));
  if (bad !== undefined) throw new Error(`"${bad}" is not a valid ${kind} in "${mini}"`);
  return mini;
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
            if (prop === 'voicing') {
              if (args.length !== 0) throw new Error('.voicing() takes no arguments');
              return pattern();
            }
            if (args.length !== 1) throw new Error(`.${prop}() expects exactly one argument`);
            const [arg] = args;
            if (prop === 's') result.patterns.push(checkMini(arg, 'sound'));
            else if (prop === 'chord') result.patterns.push(checkMini(arg, 'chord'));
            else if (prop === 'struct') result.patterns.push(checkMini(arg, 'rhythm'));
            else if (prop === 'bank') {
              if (typeof arg !== 'string' || !/^[A-Za-z0-9]+$/.test(arg)) throw new Error('.bank() expects a kit name');
            } else if (prop === 'anchor') {
              if (typeof arg !== 'string' || !KINDS.note.test(arg))
                throw new Error('.anchor() expects a note like "c4"');
            } else if (typeof arg !== 'number' || !Number.isFinite(arg)) {
              throw new Error(`.${prop}() expects a finite number, got ${String(arg)}`);
            }
            return pattern();
          };
        },
      },
    );

  const from = (kind: keyof typeof KINDS) => (mini: unknown) => {
    result.patterns.push(checkMini(mini, kind));
    return pattern();
  };

  const scope = {
    setcpm: (cpm: unknown) => {
      if (typeof cpm !== 'number' || !Number.isFinite(cpm) || cpm <= 0) throw new Error(`Invalid tempo: ${cpm}`);
      result.cpm = cpm;
    },
    s: from('sound'),
    note: from('note'),
    n: from('index'),
    chord: from('chord'),
    stack: (...layers: unknown[]) => {
      if (layers.length < 2) throw new Error('stack() should layer at least two patterns');
      return pattern();
    },
    silence: pattern(),
  };

  new Function(...Object.keys(scope), `"use strict";\n${code}`)(...Object.values(scope));
  return result;
}
