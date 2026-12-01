import type { ReactNode } from 'react';
import { STEPS, STEPS_PER_BEAT } from '../model';

/**
 * Wrap step cells into one group per beat. Every group is the same width and the gap sits between
 * groups, so every step is exactly the same size.
 */
export function BeatGroups({ children }: { children: ReactNode[] }) {
  const groups: ReactNode[] = [];
  for (let i = 0; i < children.length; i += STEPS_PER_BEAT) {
    groups.push(
      <div key={i} className="beat-group">
        {children.slice(i, i + STEPS_PER_BEAT)}
      </div>,
    );
  }
  return <>{groups}</>;
}

/** Beat numbers above a step grid. */
export function Ruler({ playStep }: { playStep: number | null }) {
  return (
    <div className="ruler" aria-hidden="true">
      <BeatGroups>
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className={i === playStep ? 'playing' : undefined}>
            {i % STEPS_PER_BEAT === 0 ? i / STEPS_PER_BEAT + 1 : ''}
          </span>
        ))}
      </BeatGroups>
    </div>
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** − value + control. */
export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label} down`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <output>{value}</output>
      <button type="button" aria-label={`${label} up`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </span>
  );
}

interface SelectProps<T extends string | number> {
  label: string;
  value: T;
  options: Array<[T, string]>;
  onChange: (value: T) => void;
}

/** A labelled dropdown. */
export function Select<T extends string | number>({ label, value, options, onChange }: SelectProps<T>) {
  return (
    <label>
      {label}{' '}
      <select
        value={value}
        onChange={(e) => {
          const raw = e.target.value;
          onChange((typeof value === 'number' ? Number(raw) : raw) as T);
        }}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
