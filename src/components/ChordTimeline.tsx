import { useEffect, useRef, useState } from 'react';
import { chordPreviewNotes, previewChord, previewNotes } from '../controller/preview';
import {
  CHORD_BARS,
  CHORD_EIGHTHS,
  CHORD_LENGTHS,
  CHORD_SETS,
  EIGHTHS_PER_BAR,
  NOTE_NAMES,
  chordFamily,
  chordName,
  type ChordBlock,
  type InstrumentTrack,
} from '../model';
import { Select } from './EditorParts';
import './ChordTimeline.css';

interface Props {
  track: InstrumentTrack;
  onChange: (changes: Partial<InstrumentTrack>) => void;
  /** Playhead: bar of the timeline and sixteenth step within it, or null when stopped. */
  playBar: number | null;
  playStep: number | null;
}

const blockAt = (chords: ChordBlock[], e: number) => chords.find((c) => e >= c.start && e < c.start + c.len);
/** Longest a chord starting at `start` can be without running into the next chord. */
const maxLen = (chords: ChordBlock[], start: number, except?: ChordBlock) =>
  chords.filter((c) => c !== except && c.start > start).reduce((m, c) => Math.min(m, c.start), CHORD_EIGHTHS) - start;

/** Chords view: pick a chord that fits the key, then click or drag on a 4-bar timeline (smallest step: an eighth). */
export default function ChordTimeline({ track, onChange, playBar, playStep }: Props) {
  const set = CHORD_SETS[chordFamily(track.scale)];
  const [armed, setArmed] = useState(0);
  const [selStart, setSelStart] = useState<number | null>(null);
  const [newLen, setNewLen] = useState(4);
  const lane = useRef<HTMLDivElement>(null);
  const latest = useRef(track);
  latest.current = track;
  const drag = useRef<{ start: number } | null>(null);

  const chords = track.chords;
  const selected = selStart == null ? undefined : chords.find((c) => c.start === selStart);
  const setChords = (next: ChordBlock[]) => onChange({ chords: [...next].sort((a, b) => a.start - b.start) });
  const playEighth = playBar == null || playStep == null ? null : playBar * EIGHTHS_PER_BAR + Math.floor(playStep / 2);

  const place = (start: number): ChordBlock | null => {
    if (blockAt(chords, start)) return null;
    const block = { degree: armed, start, len: Math.max(1, Math.min(newLen, maxLen(chords, start))) };
    setChords([...chords, block]);
    setSelStart(start);
    previewChord(track, armed);
    return block;
  };
  const remove = () => {
    if (!selected) return;
    setChords(chords.filter((c) => c !== selected));
    setSelStart(null);
  };

  // Dragging: extend a new chord, or resize one by its right edge.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!drag.current || !lane.current) return;
      const r = lane.current.getBoundingClientRect();
      const pos = Math.max(
        0,
        Math.min(CHORD_EIGHTHS - 1, Math.floor(((e.clientX - r.left) / r.width) * CHORD_EIGHTHS)),
      );
      const cs = latest.current.chords;
      const block = cs.find((c) => c.start === drag.current!.start);
      if (!block) return;
      const len = Math.max(1, Math.min(pos - block.start + 1, maxLen(cs, block.start, block)));
      if (len !== block.len) onChange({ chords: cs.map((c) => (c === block ? { ...c, len } : c)) });
    };
    const up = () => (drag.current = null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [onChange]);

  // Delete / Backspace removes the selected chord.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.key !== 'Delete' && e.key !== 'Backspace') || selStart == null) return;
      if ((e.target as HTMLElement).closest?.('input, select, textarea')) return;
      e.preventDefault();
      onChange({ chords: latest.current.chords.filter((c) => c.start !== selStart) });
      setSelStart(null);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [selStart, onChange]);

  return (
    <div className="chords-view">
      <span className="label">
        {selected
          ? `1 · Pick a chord to replace the selected ${chordName(track, selected.degree)}`
          : `1 · Pick a chord · they all fit ${NOTE_NAMES[track.root]} ${chordFamily(track.scale)}`}
      </span>
      <div className="pads" role="group" aria-label="Chords in this key">
        {set.iv.map((_, d) => (
          <button
            key={d}
            type="button"
            className="pad"
            aria-pressed={d === armed}
            aria-label={selected ? `Change selected chord to ${chordName(track, d)}` : `Use ${chordName(track, d)}`}
            onClick={() => {
              setArmed(d);
              if (selected) setChords(chords.map((c) => (c === selected ? { ...c, degree: d } : c)));
              previewNotes(track, chordPreviewNotes(track, d), 0.8);
            }}
          >
            <b>{chordName(track, d)}</b>
            <i>{set.roman[d]}</i>
          </button>
        ))}
      </div>
      <div className="chord-tools">
        <Select
          label="Chord type"
          value={track.sevenths ? 1 : 0}
          options={[
            [0, 'Triads'],
            [1, '7th chords'],
          ]}
          onChange={(v) => onChange({ sevenths: v === 1 })}
        />
        <Select label="New chord length" value={newLen} options={CHORD_LENGTHS} onChange={setNewLen} />
        {selected && (
          <button type="button" className="btn" onClick={remove}>
            Remove {chordName(track, selected.degree)}
          </button>
        )}
      </div>
      <span className="label">
        2 · Click or drag on the timeline to place it · drag a chord&apos;s right edge to make it longer · smallest step
        is an eighth note
      </span>
      <div className="lane-scroll">
        <div className="lane-ruler" aria-hidden="true">
          {Array.from({ length: CHORD_BARS }, (_, b) => (
            <span
              key={b}
              style={{ gridColumn: `${b * EIGHTHS_PER_BAR + 1} / span ${EIGHTHS_PER_BAR}` }}
              className={b === playBar ? 'playing' : undefined}
            >
              Bar {b + 1}
            </span>
          ))}
        </div>
        <div className="lane" ref={lane} role="group" aria-label="Chord timeline">
          {Array.from({ length: CHORD_EIGHTHS }, (_, e) => (
            <button
              key={e}
              type="button"
              className={[
                'lane-cell',
                e % EIGHTHS_PER_BAR === 0 && 'barline',
                Math.floor(e / 2) % 2 === 1 && 'alt',
                e === playEighth && 'playing',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{ gridColumn: e + 1 }}
              aria-label={`Add ${chordName(track, armed)} at bar ${Math.floor(e / EIGHTHS_PER_BAR) + 1}, eighth ${(e % EIGHTHS_PER_BAR) + 1}`}
              onPointerDown={(ev) => {
                ev.preventDefault();
                const b = place(e);
                if (b) drag.current = { start: b.start };
              }}
              onClick={(ev) => ev.detail === 0 && place(e)} // keyboard
            />
          ))}
          {chords.map((c) => {
            const playing = playEighth != null && playEighth >= c.start && playEighth < c.start + c.len;
            return (
              <button
                key={c.start}
                type="button"
                className={['chord-block', c.start === selStart && 'selected', playing && 'playing']
                  .filter(Boolean)
                  .join(' ')}
                style={{ gridColumn: `${c.start + 1} / span ${c.len}` }}
                aria-pressed={c.start === selStart}
                aria-label={`${chordName(track, c.degree)} for ${c.len} eighth${c.len > 1 ? 's' : ''}, bar ${Math.floor(c.start / EIGHTHS_PER_BAR) + 1}`}
                onPointerDown={(ev) => {
                  if ((ev.target as HTMLElement).dataset.handle) {
                    ev.preventDefault();
                    drag.current = { start: c.start };
                  }
                  setSelStart(c.start);
                }}
                onClick={() => {
                  setSelStart(c.start);
                  previewChord(track, c.degree);
                }}
              >
                <b>{chordName(track, c.degree)}</b>
                <i>{set.roman[c.degree]}</i>
                <span className="chord-handle" data-handle="1" title="Drag to change length" />
              </button>
            );
          })}
        </div>
      </div>
      <div className="presets">
        <span className="hint">Or start from a progression:</span>
        {set.presets.map(([name, list]) => (
          <button
            key={name}
            type="button"
            className="chip"
            onClick={() => {
              let at = 0;
              setChords(list.map(([degree, len]) => ({ degree, start: (at += len) - len, len })));
              setSelStart(null);
            }}
          >
            {name} <code>{list.map(([d]) => set.roman[d]).join(' ')}</code>
          </button>
        ))}
        <button
          type="button"
          className="chip"
          onClick={() => {
            setChords([]);
            setSelStart(null);
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}
