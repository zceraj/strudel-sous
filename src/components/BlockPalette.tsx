import './BlockPalette.css';
import type { Track } from '../model';

interface Props {
  onAddTrack: (partial?: Partial<Track>) => void;
}

interface SoundOption {
  label: string;
  /** Strudel sample name. */
  name: string;
}

/** Palette sounds grouped by category. Add more categories (e.g. melodic instruments) here. */
const SOUND_CATEGORIES: Array<{ category: string; sounds: SoundOption[] }> = [
  {
    category: 'Percussion',
    sounds: [
      { label: 'Bass drum', name: 'bd' },
      { label: 'Snare drum', name: 'sd' },
      { label: 'Rimshot', name: 'rim' },
      { label: 'Hi-hat', name: 'hh' },
      { label: 'Open hi-hat', name: 'oh' },
      { label: 'Low tom', name: 'lt' },
      { label: 'Middle tom', name: 'mt' },
      { label: 'High tom', name: 'ht' },
      { label: 'Ride cymbal', name: 'rd' },
      { label: 'Crash cymbal', name: 'cr' },
    ],
  },
];

/**
 * Library of sound / effect / pattern blocks.
 * TODO: replace buttons with draggable blocks (Blockly or custom drag-and-drop) and add effect + pattern blocks.
 */
export default function BlockPalette({ onAddTrack }: Props) {
  return (
    <aside className="panel palette" aria-label="Block palette">
      <h2>Sounds</h2>
      {SOUND_CATEGORIES.map(({ category, sounds }) => (
        <section key={category} aria-label={category}>
          <h3>{category}</h3>
          {sounds.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => onAddTrack({ name: s.label, sound: { kind: 'sample', name: s.name } })}
            >
              + {s.label}
            </button>
          ))}
        </section>
      ))}
      <h2>Effects</h2>
      <p className="placeholder">Coming soon</p>
    </aside>
  );
}
