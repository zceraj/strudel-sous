/**
 * Pitched-instrument editing surface for chords, individual notes, sound options, and preview actions.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { CHORD_RANGES, CHORD_STYLES, INSTRUMENTS, NOTE_NAMES, SCALES, type InstrumentTrack } from '../model';
import { chordProjection, type ChordSource } from '../controller/chordProjection';
import type { Note } from '../model';
import ChordTimeline from './ChordTimeline';
import { Select, Stepper } from './EditorParts';
import NotesView from './NotesView';

interface Props {
  track: InstrumentTrack;
  onChange: (changes: Partial<InstrumentTrack>) => void;
  playStep: number | null;
  playBar: number | null;
}

/** Pitched instruments: a Chords | Notes toggle, the controls that fit the instrument, then the chosen view. */
export default function InstrumentEditor({ track, onChange, playStep, playBar }: Props) {
  const inst = INSTRUMENTS[track.instrument];
  const [view, setView] = useState(track.mode);
  const chords = view === 'chords';
  const readOnly = track.mode === 'chords' && track.chords.length > 0;
  const source = useMemo<ChordSource>(
    () => ({
      bars: track.bars,
      chords: track.chords,
      root: track.root,
      scale: track.scale,
      sevenths: track.sevenths,
      range: track.range,
      style: track.style,
    }),
    [track.bars, track.chords, track.root, track.scale, track.sevenths, track.range, track.style],
  );
  const [projection, setProjection] = useState<{ source: ChordSource | null; notes: Note[]; error: string | null }>({
    source: null,
    notes: [],
    error: null,
  });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (view !== 'notes' || !source.chords.length) return;
    let cancelled = false;
    setProjection({ source: null, notes: [], error: null });
    chordProjection(source)
      .then((notes) => {
        if (!cancelled) setProjection({ source, notes, error: null });
      })
      .catch((e) => {
        if (!cancelled) setProjection({ source, notes: [], error: 'Chord preview could not load. ' + String(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [view, source, retry]);

  return (
    <>
      <div className="editor-top">
        <div className="seg" role="group" aria-label="Editing view">
          <button
            type="button"
            aria-pressed={chords}
            onClick={() => {
              setView('chords');
              onChange({ mode: 'chords' });
            }}
          >
            Chords
          </button>
          <button
            type="button"
            aria-pressed={!chords}
            onClick={() => {
              setView('notes');
              if (!track.chords.length) onChange({ mode: 'notes' });
            }}
          >
            Notes
          </button>
        </div>
        <p className="hint">
          {chords
            ? 'Place chords on the timeline. Every chord here fits the key.'
            : readOnly
              ? 'Chord tones are read-only here. Edit them in Chords, or choose Edit independent notes for a separate melody.'
              : 'Play the keyboard or draw on the grid. Drag right to hold a note longer.'}
        </p>
      </div>
      <div className="smart-controls" aria-label="Instrument controls">
        <Select
          label="Key"
          value={track.root}
          options={NOTE_NAMES.map((n, i) => [i, n])}
          onChange={(root) => onChange({ root })}
        />
        <Select
          label="Scale"
          value={track.scale}
          options={Object.entries(SCALES).map(([k, s]) => [k, s.label])}
          onChange={(scale) => onChange({ scale })}
        />
        {chords || readOnly ? (
          <>
            <Select
              label="Play style"
              value={track.style}
              options={Object.entries(CHORD_STYLES).map(([k, s]) => [k, s.label])}
              onChange={(style) => onChange({ style })}
            />
            <Select
              label="Range"
              value={track.range}
              options={CHORD_RANGES}
              onChange={(range) => onChange({ range })}
            />
          </>
        ) : (
          <span className="control">
            Octave{' '}
            <Stepper label="Octave" value={track.octave} min={0} max={6} onChange={(octave) => onChange({ octave })} />
          </span>
        )}
        {inst.tones && (
          <Select
            label="Tone"
            value={track.tone}
            options={inst.tones.map((n, i) => [i, n])}
            onChange={(tone) => onChange({ tone })}
          />
        )}
        {inst.synth && (
          <div className="synth-effects" role="group" aria-label="Synth sound">
            {(
              [
                ['fm', 'Grit (FM)', 'Adds a buzzy, metallic edge'],
                ['vibrato', 'Wobble (vibrato)', 'Changes the speed of the pitch wobble'],
              ] as const
            ).map(([field, label, explanation]) => (
              <label className="synth-knob" key={field}>
                <span
                  className="dial-face"
                  aria-hidden="true"
                  style={{ '--angle': (track[field] / 8) * 270 - 135 + 'deg' } as CSSProperties}
                >
                  <i />
                </span>
                <span className="knob-copy">
                  <b>{label}</b>
                  <output>{track[field].toFixed(1)}</output>
                  <small>{explanation}</small>
                  <input
                    aria-label={label}
                    type="range"
                    min={0}
                    max={8}
                    step={0.5}
                    value={track[field]}
                    title={explanation}
                    onChange={(e) => onChange({ [field]: Number(e.target.value) })}
                  />
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
      {!chords && track.chords.length > 0 && (
        <div className="chord-source" data-no-musical-typing>
          <div className="seg" role="group" aria-label="Notes playback source">
            <button type="button" aria-pressed={track.mode === 'chords'} onClick={() => onChange({ mode: 'chords' })}>
              Chord preview
            </button>
            <button type="button" aria-pressed={track.mode === 'notes'} onClick={() => onChange({ mode: 'notes' })}>
              Edit independent notes
            </button>
          </div>
          <p className="hint">
            {readOnly
              ? 'Playing chords. These rectangles are read-only; edit them in Chords.'
              : 'Playing independent notes. Striped chord references are silent.'}{' '}
            Both patterns are kept separately.
          </p>
          {projection.source !== source && (
            <p role="status" className="hint">
              Loading chord voicings…
            </p>
          )}
          {projection.source === source && projection.error && (
            <p role="alert">
              {projection.error}{' '}
              <button type="button" className="btn" onClick={() => setRetry((n) => n + 1)}>
                Retry chord preview
              </button>
            </p>
          )}
        </div>
      )}
      {chords ? (
        <ChordTimeline key={track.id} track={track} onChange={onChange} playBar={playBar} playStep={playStep} />
      ) : (
        <NotesView
          key={track.id}
          track={track}
          onChange={(changes) => onChange('notes' in changes ? { ...changes, mode: 'notes' } : changes)}
          playStep={playStep}
          playBar={playBar}
          readOnly={readOnly}
          reference={projection.source === source ? projection.notes : []}
        />
      )}
    </>
  );
}
