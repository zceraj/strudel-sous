import type { PatternBlock, Project, Track } from './types';
import { clampEffect } from './effects';

/** Convert a step grid to Strudel mini-notation, e.g. [x, _, x, _] with "bd" -> "bd ~ bd ~". */
export function patternToMiniNotation(soundName: string, pattern: PatternBlock): string {
  if (pattern.steps.length === 0) return '~';
  return pattern.steps.map((hit) => (hit ? soundName : '~')).join(' ');
}

/** Generate the Strudel expression for a single track. */
export function trackToCode(track: Track): string {
  let code = `s("${patternToMiniNotation(track.sound.name, track.pattern)}")`;
  for (const effect of track.effects) {
    code += `.${effect.type}(${clampEffect(effect.type, effect.value)})`;
  }
  return code;
}

/**
 * Generate a complete Strudel program for a project.
 * Muted tracks are omitted. Multiple tracks are layered with `stack(...)`.
 */
export function generateCode(project: Project): string {
  const active = project.tracks.filter((t) => !t.muted);
  const header = `setcpm(${project.cpm})`;
  if (active.length === 0) return `${header}\nsilence`;
  if (active.length === 1) return `${header}\n${trackToCode(active[0])}`;
  const body = active.map((t) => `  ${trackToCode(t)}`).join(',\n');
  return `${header}\nstack(\n${body}\n)`;
}
