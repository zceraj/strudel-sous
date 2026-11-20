import type { Track } from '../model';

interface Props {
  onAddTrack: (partial?: Partial<Track>) => void;
}

const SOUNDS: Array<{ label: string; name: string }> = [
  { label: 'Kick', name: 'bd' },
  { label: 'Snare', name: 'sd' },
  { label: 'Hi-hat', name: 'hh' },
  { label: 'Clap', name: 'cp' },
];

/**
 * Library of sound / effect / pattern blocks.
 * TODO: replace buttons with draggable blocks (Blockly or custom drag-and-drop) and add effect + pattern blocks.
 */
export default function BlockPalette({ onAddTrack }: Props) {
  return (
    <aside className="panel palette" aria-label="Block palette">
      <h2>Sounds</h2>
      {SOUNDS.map((s) => (
        <button
          key={s.name}
          type="button"
          onClick={() => onAddTrack({ name: s.label, sound: { kind: 'sample', name: s.name } })}
        >
          + {s.label}
        </button>
      ))}
      <h2>Effects</h2>
      <p className="placeholder">Coming soon</p>
    </aside>
  );
}
