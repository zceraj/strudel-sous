import { useState, type CSSProperties } from 'react';
import type { TrackChanges } from '../controller/useProject';
import {
  DRUM_KITS,
  EIGHTHS_PER_BAR,
  FEATURED_KITS,
  INSTRUMENT_GROUPS,
  INSTRUMENTS,
  STEPS_PER_BAR,
  kitCount,
  kitLabel,
  styleHits,
  type PlayPosition,
  type Section,
  type Track,
} from '../model';
import { DRAG_TYPE } from './Palette';
import { trackColor } from './trackColor';
import './TrackList.css';

interface Props {
  tracks: Track[];
  selectedId: string | null;
  /** Playhead (bar and step), or null when stopped. */
  position: PlayPosition | null;
  onSelect: (id: string) => void;
  onChange: (id: string, changes: TrackChanges) => void;
  onRemove: (id: string) => void;
  onAdd: (spec: string) => void;
  /** In a song: the section being edited. The timeline is then that section, and each track can be in it or not. */
  section?: Section;
  /** Set the bars a track plays in the section (null = not in it). */
  onPart?: (trackId: string, bars: boolean[] | null) => void;
}

/**
 * Which steps of the timeline have anything playing, for the overview strip.
 * The timeline is `span` bars long; a shorter loop repeats across it, as it does when it plays.
 * `perBar` cells per bar (16, or 4 for long sections): a cell is on if any of its steps is.
 */
function activity(t: Track, span: number, perBar: number): boolean[] {
  const loop = t.bars * STEPS_PER_BAR;
  let on: (step: number) => boolean;
  if (t.type === 'drums') on = (s) => t.rows.some((r) => r.steps[s] && kitCount(t.kit, r.piece) > 0);
  else if (t.mode === 'chords') {
    const hits = new Set(styleHits(t.style).map((h) => h.step));
    const eighth = STEPS_PER_BAR / EIGHTHS_PER_BAR;
    on = (s) =>
      hits.has(s % STEPS_PER_BAR) &&
      t.chords.some((c) => Math.floor(s / eighth) >= c.start && Math.floor(s / eighth) < c.start + c.len);
  } else on = (s) => t.notes.some((n) => s >= n.step && s < n.step + n.len);
  const group = STEPS_PER_BAR / perBar;
  return Array.from({ length: span * perBar }, (_, c) =>
    Array.from({ length: group }, (_, k) => on((c * group + k) % loop)).some(Boolean),
  );
}

/** Bar numbers across the top of the track area, lined up with every track's strip. */
function TimelineRuler({ span, playBar }: { span: number; playBar: number | null }) {
  return (
    <div className="timeline-ruler">
      {Array.from({ length: span }, (_, b) => (
        <span key={b} className={b === playBar ? 'playing' : undefined}>
          {b + 1}
        </span>
      ))}
    </div>
  );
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
export default function TrackList({
  tracks,
  selectedId,
  position,
  onSelect,
  onChange,
  onRemove,
  onAdd,
  section,
  onPart,
}: Props) {
  const [dragOver, setDragOver] = useState(false);
  // The timeline: the section being edited, or else as long as the longest loop (every loop length
  // divides the next, so they all line up).
  const span = section ? section.bars : Math.max(1, ...tracks.map((t) => t.bars));
  // In a song, the playhead shows only while this section is the one playing.
  const playBar = !position
    ? null
    : section
      ? position.song?.sectionId === section.id
        ? position.song.bar
        : null
      : position.bar % span;
  const playStep = position && playBar != null ? playBar * STEPS_PER_BAR + position.step : null;
  // Long sections show beats instead of sixteenths, so the strips don't turn into hundreds of cells.
  const perBar = span > 8 ? 4 : STEPS_PER_BAR;
  const playCell = playStep == null ? null : Math.floor(playStep / (STEPS_PER_BAR / perBar));
  const timeline = { '--steps': span * perBar, '--bars': span } as CSSProperties;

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
      {section && tracks.length > 0 && (
        <p className="hint section-hint">
          Editing <b>{section.name}</b>: tick the tracks that play in it, and click a bar of a strip to silence that
          track there. New tracks join this section.
        </p>
      )}
      <ul className="track-list" aria-label="Tracks" style={timeline}>
        {tracks.length > 0 && (
          <li className="timeline-row" aria-hidden="true">
            <TimelineRuler span={span} playBar={playBar} />
          </li>
        )}
        {playStep != null && tracks.length > 0 && (
          // One line through every track, like the playhead in a DAW. It sits in the strips' column.
          <li
            className="playhead-lane"
            aria-hidden="true"
            data-testid="playhead"
            style={{ gridRow: `1 / span ${tracks.length + 1}` }}
          >
            <span style={{ left: `${(playStep / (span * STEPS_PER_BAR)) * 100}%` }} />
          </li>
        )}
        {tracks.map((t) => {
          const part = section?.parts[t.id];
          return (
            <li
              key={t.id}
              className={[
                'track',
                trackColor(t),
                t.id === selectedId && 'selected',
                t.muted && 'muted',
                section && !part && 'not-in-section',
              ]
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
                {section && onPart && (
                  <label className="in-section" title={`Play ${t.name} in ${section.name}`}>
                    <input
                      type="checkbox"
                      checked={!!part}
                      aria-label={`${t.name} plays in ${section.name}`}
                      onChange={() => onPart(t.id, part ? null : Array<boolean>(section.bars).fill(true))}
                    />
                    Plays
                  </label>
                )}
                <button
                  type="button"
                  className="ms m"
                  aria-pressed={t.muted}
                  aria-label={`Mute ${t.name}`}
                  title="Mute: silence this track"
                  onClick={() => onChange(t.id, { muted: !t.muted })}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path className="fill" d="M2 6h2.5L8 3v10L4.5 10H2z" />
                    <path d="M10.5 6l4 4M14.5 6l-4 4" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="ms s"
                  aria-pressed={t.solo}
                  aria-label={`Solo ${t.name}`}
                  title="Solo: play only soloed tracks"
                  onClick={() => onChange(t.id, { solo: !t.solo })}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M2.5 10V8a5.5 5.5 0 0 1 11 0v2" />
                    <rect className="fill" x="1.75" y="9" width="3" height="4.5" rx="1" />
                    <rect className="fill" x="11.25" y="9" width="3" height="4.5" rx="1" />
                  </svg>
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
              <div className="strip">
                <div className="region" aria-hidden="true">
                  {activity(t, span, perBar).map((on, i) => (
                    <i
                      key={i}
                      className={[on && 'on', i % perBar === 0 && i > 0 && 'bar-start', i === playCell && 'playing']
                        .filter(Boolean)
                        .join(' ')}
                    />
                  ))}
                </div>
                {section && onPart && (
                  // One switch per bar over the strip: does this track play in this bar of the section?
                  <div className="bar-switches" role="group" aria-label={`${t.name} bars in ${section.name}`}>
                    {Array.from({ length: section.bars }, (_, b) => {
                      const plays = !!part?.[b];
                      return (
                        <button
                          key={b}
                          type="button"
                          aria-pressed={plays}
                          aria-label={`${t.name} in bar ${b + 1}`}
                          title={`Bar ${b + 1}: ${plays ? 'plays (click to silence)' : 'silent (click to play)'}`}
                          onClick={() =>
                            onPart(
                              t.id,
                              Array.from({ length: section.bars }, (_, i) => (i === b ? !plays : !!part?.[i])),
                            )
                          }
                        />
                      );
                    })}
                  </div>
                )}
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
          );
        })}
        <li className="drop" aria-hidden="true">
          {tracks.length
            ? 'Drop here to add a track'
            : 'No tracks yet. Drag the drum kit or an instrument here, or click one on the left.'}
        </li>
      </ul>
    </section>
  );
}
