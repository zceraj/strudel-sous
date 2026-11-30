import {
  DRUM_KITS,
  DRUM_PIECES,
  INSTRUMENTS,
  NOTE_NAMES,
  SCALES,
  SOUNDS,
  STEPS,
  STEPS_PER_BEAT,
  isBlackKey,
  kitLabel,
  midiToName,
  scaleRows,
} from './catalog';
import type { DrumTrack, InstrumentTrack, ProtoTrack, SoundsTrack } from './types';

interface EditorProps<T extends ProtoTrack> {
  track: T;
  onChange: (changes: Partial<T>) => void;
  /** Current playhead step, or -1 when stopped. */
  playStep: number;
}

const cellClass = (on: boolean, i: number, playStep: number, extra = '') =>
  ['cell', on && 'on', i % STEPS_PER_BEAT === 0 && 'beat-start', i === playStep && 'playing', extra]
    .filter(Boolean)
    .join(' ');

/** Beat numbers above the grid, like a ruler in a DAW. */
function Ruler({ playStep }: { playStep: number }) {
  return (
    <div className="ruler" aria-hidden="true">
      {Array.from({ length: STEPS }, (_, i) => (
        <span key={i} className={cellClass(false, i, playStep, 'ruler-cell')}>
          {i % STEPS_PER_BEAT === 0 ? i / STEPS_PER_BEAT + 1 : ''}
        </span>
      ))}
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <span className="stepper" aria-label={label} role="group">
      <button type="button" aria-label={`${label} down`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span className="stepper-value">{value}</span>
      <button type="button" aria-label={`${label} up`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </span>
  );
}

// ---------------- Drums: step sequencer, one row per drum piece ----------------

export function DrumEditor({ track, onChange, playStep }: EditorProps<DrumTrack>) {
  const kit = DRUM_KITS[track.kit] ?? {};
  const updateRow = (r: number, changes: Partial<DrumTrack['rows'][number]>) =>
    onChange({ rows: track.rows.map((row, i) => (i === r ? { ...row, ...changes } : row)) });
  const unused = Object.keys(DRUM_PIECES).filter((p) => !track.rows.some((r) => r.piece === p));

  return (
    <div className="editor">
      <div className="grid-wrap">
        <div className="grid-row">
          <span className="row-label" />
          <Ruler playStep={playStep} />
        </div>
        {track.rows.map((row, r) => {
          const count = kit[row.piece] ?? 0;
          const name = DRUM_PIECES[row.piece];
          return (
            <div
              key={row.piece}
              className={count ? 'grid-row' : 'grid-row missing'}
              title={count ? undefined : `${kitLabel(track.kit)} has no ${name.toLowerCase()}`}
            >
              <span className="row-label">
                <span className="row-name">{name}</span>
                {count > 1 && (
                  <Stepper
                    label={`${name} sample`}
                    value={row.variant + 1}
                    min={1}
                    max={count}
                    onChange={(v) => updateRow(r, { variant: v - 1 })}
                  />
                )}
                {!count && <span className="row-note">not in kit</span>}
              </span>
              <div className="cells" role="group" aria-label={`${name} steps`}>
                {row.steps.map((on, i) => (
                  <button
                    key={i}
                    type="button"
                    className={cellClass(on, i, playStep)}
                    aria-pressed={on}
                    aria-label={`${name} step ${i + 1}`}
                    onClick={() => updateRow(r, { steps: row.steps.map((s, j) => (j === i ? !s : s)) })}
                  />
                ))}
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={`Remove ${name} row`}
                onClick={() => onChange({ rows: track.rows.filter((_, i) => i !== r) })}
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
      <div className="editor-footer">
        <label>
          Add drum{' '}
          <select
            value=""
            onChange={(e) =>
              e.target.value &&
              onChange({
                rows: [...track.rows, { piece: e.target.value, variant: 0, steps: Array(STEPS).fill(false) }],
              })
            }
          >
            <option value="">Choose…</option>
            {unused.map((p) => (
              <option key={p} value={p} disabled={!kit[p]}>
                {DRUM_PIECES[p]}
                {kit[p] ? '' : ' (not in this kit)'}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => onChange({ rows: track.rows.map((r) => ({ ...r, steps: r.steps.map(() => false) })) })}
        >
          Clear pattern
        </button>
      </div>
    </div>
  );
}

// ---------------- Pitched instruments: piano roll ----------------

export function PianoRoll({ track, onChange, playStep }: EditorProps<InstrumentTrack>) {
  const inst = INSTRUMENTS[track.instrument];
  const rows = scaleRows(track.root, track.scale, track.octave);
  const has = (midi: number, step: number) => track.notes.some((n) => n.midi === midi && n.step === step);
  const toggle = (midi: number, step: number) =>
    onChange({
      notes: has(midi, step)
        ? track.notes.filter((n) => !(n.midi === midi && n.step === step))
        : [...track.notes, { midi, step }],
    });
  const hidden = track.notes.filter((n) => !rows.includes(n.midi)).length;

  return (
    <div className="editor">
      <div className="smart-controls" aria-label="Smart controls">
        <label>
          Key{' '}
          <select value={track.root} onChange={(e) => onChange({ root: Number(e.target.value) })}>
            {NOTE_NAMES.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Scale{' '}
          <select value={track.scale} onChange={(e) => onChange({ scale: e.target.value })}>
            {Object.entries(SCALES).map(([k, s]) => (
              <option key={k} value={k}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <span className="control">
          Octave{' '}
          <Stepper label="Octave" value={track.octave} min={0} max={6} onChange={(octave) => onChange({ octave })} />
        </span>
        {inst.source === 'synth' && (
          <>
            <label>
              Grit (FM){' '}
              <input
                type="range"
                min={0}
                max={8}
                step={0.5}
                value={track.fm}
                onChange={(e) => onChange({ fm: Number(e.target.value) })}
              />
            </label>
            <label>
              Wobble (vibrato){' '}
              <input
                type="range"
                min={0}
                max={8}
                step={0.5}
                value={track.vibrato}
                onChange={(e) => onChange({ vibrato: Number(e.target.value) })}
              />
            </label>
          </>
        )}
      </div>
      {hidden > 0 && (
        <p className="hint">
          {hidden} note{hidden > 1 ? 's are' : ' is'} outside this key/scale/octave. They still play; switch back to see
          them.
        </p>
      )}
      <div className="grid-wrap piano-roll">
        <div className="grid-row">
          <span className="row-label key" />
          <Ruler playStep={playStep} />
        </div>
        {rows.map((midi) => {
          const name = midiToName(midi);
          return (
            <div
              key={midi}
              className={`grid-row ${isBlackKey(midi) ? 'black' : 'white'} ${midi % 12 === track.root ? 'root' : ''}`}
            >
              <span className="row-label key">{name}</span>
              <div className="cells" role="group" aria-label={`${name} steps`}>
                {Array.from({ length: STEPS }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={cellClass(has(midi, i), i, playStep)}
                    aria-pressed={has(midi, i)}
                    aria-label={`${name} step ${i + 1}`}
                    onClick={() => toggle(midi, i)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="editor-footer">
        <span className="hint">Click several notes in one column to make a chord.</span>
        <button type="button" onClick={() => onChange({ notes: [] })}>
          Clear notes
        </button>
      </div>
    </div>
  );
}

// ---------------- Sounds & loops: one lane of hits, or a stretched loop ----------------

export function SoundsEditor({ track, onChange, playStep }: EditorProps<SoundsTrack>) {
  const opt = SOUNDS[track.sound];
  return (
    <div className="editor">
      <div className="smart-controls" aria-label="Smart controls">
        {opt.variants > 1 && (
          <span className="control">
            Sample{' '}
            <Stepper
              label="Sample"
              value={track.variant + 1}
              min={1}
              max={opt.variants}
              onChange={(v) => onChange({ variant: v - 1 })}
            />
          </span>
        )}
        {opt.mode === 'loop' && (
          <label>
            Loop length{' '}
            <select value={track.loopBars} onChange={(e) => onChange({ loopBars: Number(e.target.value) })}>
              {[1, 2, 4].map((b) => (
                <option key={b} value={b}>
                  {b} bar{b > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {opt.mode === 'loop' ? (
        <div className="loop-region" style={{ ['--bars' as string]: track.loopBars }}>
          {Array.from({ length: track.loopBars }, (_, i) => (
            <span key={i}>bar {i + 1}</span>
          ))}
          <p className="hint">Loops play continuously and stretch to the tempo, like an Apple Loop.</p>
        </div>
      ) : (
        <div className="grid-wrap">
          <div className="grid-row">
            <span className="row-label" />
            <Ruler playStep={playStep} />
          </div>
          <div className="grid-row">
            <span className="row-label">
              <span className="row-name">{opt.label}</span>
            </span>
            <div className="cells" role="group" aria-label={`${opt.label} steps`}>
              {track.steps.map((on, i) => (
                <button
                  key={i}
                  type="button"
                  className={cellClass(on, i, playStep)}
                  aria-pressed={on}
                  aria-label={`${opt.label} step ${i + 1}`}
                  onClick={() => onChange({ steps: track.steps.map((s, j) => (j === i ? !s : s)) })}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
