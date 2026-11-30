import './TrackRow.css';
import type { Track } from '../model';

interface Props {
  track: Track;
  onChange: (changes: Partial<Track>) => void;
  onRemove: () => void;
}

/** A single track: name, mute, and a clickable step grid. TODO: effect blocks, sliders, note picker. */
export default function TrackRow({ track, onChange, onRemove }: Props) {
  const toggleStep = (i: number) => {
    const steps = track.pattern.steps.map((on, j) => (j === i ? !on : on));
    onChange({ pattern: { steps } });
  };

  return (
    <div className="track" data-testid="track">
      <span className="track-name">{track.name}</span>
      <div className="steps" role="group" aria-label={`${track.name} steps`}>
        {track.pattern.steps.map((on, i) => (
          <button
            key={i}
            type="button"
            className={on ? 'step on' : 'step'}
            aria-pressed={on}
            aria-label={`Step ${i + 1}`}
            onClick={() => toggleStep(i)}
          />
        ))}
      </div>
      <label>
        <input type="checkbox" checked={track.muted} onChange={(e) => onChange({ muted: e.target.checked })} /> Mute
      </label>
      <button type="button" onClick={onRemove} aria-label={`Remove ${track.name}`}>
        ✕
      </button>
    </div>
  );
}
