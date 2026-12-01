import { useState } from 'react';
import type { TrackChanges } from '../controller/useProject';
import {
  DRUM_KITS,
  FEATURED_KITS,
  INSTRUMENT_GROUPS,
  INSTRUMENTS,
  STEPS,
  kitCount,
  kitLabel,
  styleHits,
  type Track,
} from '../model';
import { DRAG_TYPE } from './Palette';
import { trackColor } from './trackColor';
import './TrackList.css';

interface Props {
  tracks: Track[];
  selectedId: string | null;
  /** Current playhead step, or null when stopped. */
  playStep: number | null;
  onSelect: (id: string) => void;
  onChange: (id: string, changes: TrackChanges) => void;
  onRemove: (id: string) => void;
  onAdd: (spec: string) => void;
}

/** Which steps of the bar have anything in them, for the small overview strip. */
function activity(t: Track): boolean[] {
  if (t.type === 'drums')
    return Array.from({ length: STEPS }, (_, i) => t.rows.some((r) => r.steps[i] && kitCount(t.kit, r.piece) > 0));
  if (t.mode === 'chords') {
    const a = Array<boolean>(STEPS).fill(false);
    if (t.chords.length) for (const h of styleHits(t.style)) a[h.step] = true;
    return a;
  }
  return Array.from({ length: STEPS }, (_, i) => t.notes.some((n) => i >= n.step && i < n.step + n.len));
}

/** The sound picker inside each track: drum kits, or instruments grouped by type. */
function SoundSelect({ track, onChange }: { track: Track; onChange: Props['onChange'] }) {
  if (track.type === 'drums') {
    const others = Object.keys(DRUM_KITS)
      .filter((k) => !FEATURED_KITS.includes(k))
      .sort();
    return (
      <select
        className="track-sound"
        value={track.kit}
        aria-label={`${track.name} kit`}
        onChange={(e) => onChange(track.id, { kit: e.target.value })}
      >
        <optgroup label="Popular kits">
          {FEATURED_KITS.map((k) => (
            <option key={k || 'default'} value={k}>
              {kitLabel(k)}
            </option>
          ))}
        </optgroup>
        <optgroup label="All kits">
          {others.map((k) => (
            <option key={k} value={k}>
              {kitLabel(k)}
            </option>
          ))}
        </optgroup>
      </select>
    );
  }
  return (
    <select
      className="track-sound"
      value={track.instrument}
      aria-label={`${track.name} instrument`}
      onChange={(e) => {
        const inst = INSTRUMENTS[e.target.value];
        onChange(track.id, { instrument: inst.id, name: inst.label, octave: inst.octave, tone: 0 });
      }}
    >
      {INSTRUMENT_GROUPS.map((g) => (
        <optgroup key={g.category} label={g.label}>
          {g.instruments.map((i) => (
            <option key={i.id} value={i.id}>
              {i.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}

/** The track list (GarageBand's tracks area). Drop a sidebar tile anywhere on it to add a track at the bottom. */
export default function TrackList({ tracks, selectedId, playStep, onSelect, onChange, onRemove, onAdd }: Props) {
  const [dragOver, setDragOver] = useState(false);

  return (
    <section
      className={dragOver ? 'panel tracks-panel drag-over' : 'panel tracks-panel'}
      aria-label="Track list"
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const spec = e.dataTransfer.getData(DRAG_TYPE);
        if (spec === 'drums' || /^instrument:\w+$/.test(spec)) onAdd(spec);
      }}
    >
      <ul className="track-list" aria-label="Tracks">
        {tracks.map((t) => (
          <li
            key={t.id}
            className={['track', trackColor(t), t.id === selectedId && 'selected', t.muted && 'muted']
              .filter(Boolean)
              .join(' ')}
            data-testid="track"
            onClick={(e) => {
              if (!(e.target as HTMLElement).closest('button, select, input')) onSelect(t.id);
            }}
          >
            <div className="track-head">
              <button
                type="button"
                className="track-name"
                aria-current={t.id === selectedId}
                onClick={() => onSelect(t.id)}
              >
                {t.name}
              </button>
              <SoundSelect track={t} onChange={onChange} />
            </div>
            <div className="track-ctrls">
              <button
                type="button"
                className="ms m"
                aria-pressed={t.muted}
                aria-label={`Mute ${t.name}`}
                title="Mute: silence this track"
                onClick={() => onChange(t.id, { muted: !t.muted })}
              >
                M
              </button>
              <button
                type="button"
                className="ms s"
                aria-pressed={t.solo}
                aria-label={`Solo ${t.name}`}
                title="Solo: play only soloed tracks"
                onClick={() => onChange(t.id, { solo: !t.solo })}
              >
                S
              </button>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={t.volume}
                aria-label={`${t.name} volume`}
                title="Volume"
                onChange={(e) => onChange(t.id, { volume: Number(e.target.value) })}
              />
            </div>
            <div className="region" aria-hidden="true">
              {activity(t).map((on, i) => (
                <i key={i} className={[on && 'on', i === playStep && 'playing'].filter(Boolean).join(' ')} />
              ))}
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Delete ${t.name}`}
              title="Delete track"
              onClick={() => onRemove(t.id)}
            >
              ✕
            </button>
          </li>
        ))}
        <li className="drop" aria-hidden="true">
          {tracks.length
            ? 'Drop here to add a track'
            : 'No tracks yet. Drag the drum kit or an instrument here, or click one on the left.'}
        </li>
      </ul>
    </section>
  );
}
