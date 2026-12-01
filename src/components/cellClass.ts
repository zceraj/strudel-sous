import { STEPS_PER_BEAT } from '../model';

/** CSS classes for a step cell: on/off, every-other-beat shading, playhead. */
export function cellClass(on: boolean, step: number, playStep: number | null, extra = ''): string {
  return [
    'cell',
    on && 'on',
    step % STEPS_PER_BEAT === 0 && 'beat-start',
    Math.floor(step / STEPS_PER_BEAT) % 2 === 1 && 'alt',
    step === playStep && 'playing',
    extra,
  ]
    .filter(Boolean)
    .join(' ');
}
