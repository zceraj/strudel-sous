import { useState } from 'react';
import { DRUM_KITS, FEATURED_KITS, INSTRUMENT_GROUPS, SOUNDS, SOUND_GROUPS, STEPS, kitLabel } from './catalog';
import type { CodeLine } from './codegen';
import { TYPE_INFO, subtitle } from './trackInfo';
import type { ProtoTrack, TrackType } from './types';

/** Which steps have any hit/note, for the small overview "region" in the track list. */
function activity(t: ProtoTrack): boolean[] {
  if (t.type === 'drums') return Array.from({ length: STEPS }, (_, i) => t.rows.some((r) => r.steps[i]));
  if (t.type === 'instrument') return Array.from({ length: STEPS }, (_, i) => t.notes.some((n) => n.step === i));
  if (SOUNDS[t.sound].mode === 'loop') return Array(STEPS).fill(true);
  return t.steps;
}

// ---------------- Library: choose the sound for the selected track ----------------

interface LibraryProps {
  track: ProtoTrack | undefined;
  onChange: (changes: Partial<ProtoTrack>) => void;
}

export function Library({ track, onChange }: LibraryProps) {
  const [query, setQuery] = useState('');
  if (!track) return <p className="hint">Select a track to choose its sound.</p>;

  if (track.type === 'drums') {
    const q = query.trim().toLowerCase();
    const others = Object.keys(DRUM_KITS).filter(
      (k) => !FEATURED_KITS.includes(k) && kitLabel(k).toLowerCase().includes(q),
    );
    const kitButton = (k: string) => (
      <button
        key={k || 'default'}
        type="button"
        className={track.kit === k ? 'lib-item selected' : 'lib-item'}
        aria-pressed={track.kit === k}
        onClick={() => onChange({ kit: k })}
      >
        {kitLabel(k)}
        <small>{Object.keys(DRUM_KITS[k]).length} sounds</small>
      </button>
    );
    return (
      <>
        <h3>Popular kits</h3>
        {FEATURED_KITS.map(kitButton)}
        <h3>All kits</h3>
        <input
          type="search"
          placeholder="Search 68 kits…"
          aria-label="Search drum kits"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="lib-scroll">{others.map(kitButton)}</div>
      </>
    );
  }

  if (track.type === 'instrument') {
    return (
      <>
        {INSTRUMENT_GROUPS.map(({ group, instruments }) => (
          <section key={group} aria-label={group}>
            <h3>{group}</h3>
            {instruments.map((i) => (
              <button
                key={i.id}
                type="button"
                className={track.instrument === i.id ? 'lib-item selected' : 'lib-item'}
                aria-pressed={track.instrument === i.id}
                onClick={() => onChange({ instrument: i.id, name: i.label, octave: i.octave })}
              >
                {i.label}
              </button>
            ))}
          </section>
        ))}
      </>
    );
  }

  return (
    <>
      {SOUND_GROUPS.map(({ group, sounds }) => (
        <section key={group} aria-label={group}>
          <h3>{group}</h3>
          {sounds.map((s) => (
            <button
              key={s.id}
              type="button"
              className={track.sound === s.id ? 'lib-item selected' : 'lib-item'}
              aria-pressed={track.sound === s.id}
              onClick={() => onChange({ sound: s.id, name: s.label, variant: 0 })}
            >
              {s.label}
              {s.mode === 'loop' && <small>loop</small>}
            </button>
          ))}
        </section>
      ))}
    </>
  );
}

// ---------------- Track list (GarageBand's tracks area) ----------------

interface TrackListProps {
  tracks: ProtoTrack[];
  selectedId: string | null;
  playStep: number;
  onSelect: (id: string) => void;
  onChange: (id: string, changes: Partial<ProtoTrack>) => void;
  onRemove: (id: string) => void;
}

export function TrackList({ tracks, selectedId, playStep, onSelect, onChange, onRemove }: TrackListProps) {
  return (
    <ul className="track-list" aria-label="Tracks">
      {tracks.map((t) => (
        <li
          key={t.id}
          className={`track-item type-${t.type} ${t.id === selectedId ? 'selected' : ''} ${t.muted ? 'is-muted' : ''}`}
        >
          <button
            type="button"
            className="track-head"
            onClick={() => onSelect(t.id)}
            aria-current={t.id === selectedId}
          >
            <span className="track-icon" aria-hidden="true">
              {TYPE_INFO[t.type].icon}
            </span>
            <span>
              <span className="track-title">{t.name}</span>
              <small>{subtitle(t)}</small>
            </span>
          </button>
          <div className="track-buttons">
            <button
              type="button"
              className={t.muted ? 'ms on' : 'ms'}
              aria-pressed={t.muted}
              aria-label={`Mute ${t.name}`}
              title="Mute"
              onClick={() => onChange(t.id, { muted: !t.muted })}
            >
              M
            </button>
            <button
              type="button"
              className={t.solo ? 'ms on solo' : 'ms'}
              aria-pressed={t.solo}
              aria-label={`Solo ${t.name}`}
              title="Solo"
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
              onChange={(e) => onChange(t.id, { volume: Number(e.target.value) })}
            />
          </div>
          <button type="button" className="region" onClick={() => onSelect(t.id)} aria-label={`Edit ${t.name}`}>
            {activity(t).map((on, i) => (
              <span key={i} className={[on && 'on', i === playStep && 'playing'].filter(Boolean).join(' ')} />
            ))}
          </button>
          <button type="button" className="icon-btn" aria-label={`Delete ${t.name}`} onClick={() => onRemove(t.id)}>
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

// ---------------- New track chooser (GarageBand's "Choose a track type") ----------------

export function NewTrackPicker({ onPick, onCancel }: { onPick: (type: TrackType) => void; onCancel: () => void }) {
  return (
    <div className="picker" role="dialog" aria-label="Choose a track type">
      <h2>Choose a track type</h2>
      <div className="picker-cards">
        {(Object.keys(TYPE_INFO) as TrackType[]).map((type) => (
          <button key={type} type="button" className={`picker-card type-${type}`} onClick={() => onPick(type)}>
            <span className="picker-icon" aria-hidden="true">
              {TYPE_INFO[type].icon}
            </span>
            <strong>{TYPE_INFO[type].label}</strong>
            <span>{TYPE_INFO[type].blurb}</span>
            <code>{TYPE_INFO[type].code}</code>
          </button>
        ))}
      </div>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}

// ---------------- Code view: selected track's lines are highlighted ----------------

export function CodeView({ lines, selectedId }: { lines: CodeLine[]; selectedId: string | null }) {
  return (
    <pre className="proto-code" data-testid="generated-code">
      {lines.map((l, i) => (
        <code
          key={i}
          className={[l.trackId && l.trackId === selectedId && 'hl', l.text.trim().startsWith('//') && 'comment']
            .filter(Boolean)
            .join(' ')}
        >
          {l.text}
          {'\n'}
        </code>
      ))}
    </pre>
  );
}
