import type { EffectType } from './types';

/** Allowed ranges for each effect — sliders are clamped to these so users can't produce invalid values. */
export const EFFECT_RANGES: Record<
  EffectType,
  { min: number; max: number; step: number; default: number; label: string }
> = {
  lpf: { min: 50, max: 20000, step: 10, default: 2000, label: 'Low-pass filter' },
  room: { min: 0, max: 1, step: 0.05, default: 0.3, label: 'Reverb' },
  delay: { min: 0, max: 1, step: 0.05, default: 0.25, label: 'Delay' },
  gain: { min: 0, max: 2, step: 0.05, default: 1, label: 'Volume' },
};

export function clampEffect(type: EffectType, value: number): number {
  const { min, max } = EFFECT_RANGES[type];
  return Math.min(max, Math.max(min, value));
}
