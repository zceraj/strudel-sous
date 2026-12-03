import { useState } from 'react';
import { previewDrum } from '../controller/preview';
import { DRUM_PIECES, STEPS_PER_BAR, emptySteps, kitCount, kitLabel, type DrumRow, type DrumTrack } from '../model';
import { BarTabs, BeatGroups, Ruler, Stepper } from './EditorParts';
import { cellClass, visibleStep } from './cellClass';

interface Props {
  track: DrumTrack;
  onChange: (changes: Partial<DrumTrack>) => void;
  playStep: number | null;
  /** Playhead bar, counted up to MAX_BARS (this track uses it modulo its length), or null. */
  playBar: number | null;
}

/** Step sequencer: one row per drum, 16 steps per bar, one bar on screen at a time. */
export default function DrumEditor({ track, onChange, playStep, playBar }: Props) {
  const [tab, setTab] = useState(0);
  const view = Math.min(tab, track.bars - 1);
  const off = view * STEPS_PER_BAR;
  const bar = playBar == null ? null : playBar % track.bars;
  const step = visibleStep(playStep, bar, view);
  const copyBar = () =>
    onChange({
      rows: track.rows.map((r) => ({ ...r, steps: r.steps.map((_, i) => r.steps[off + (i % STEPS_PER_BAR)]) })),
    });
  const setRow = (r: number, changes: Partial<DrumRow>) =>
    onChange({ rows: track.rows.map((row, i) => (i === r ? { ...row, ...changes } : row)) });
  const unused = Object.keys(DRUM_PIECES).filter((p) => !track.rows.some((r) => r.piece === p));

  return (
    <>
      <BarTabs bars={track.bars} view={view} onView={setTab} playBar={bar} onCopy={copyBar} />
      <div className="grid-scroll">
        <div className="grid">
          <div className="grid-row">
            <span />
            <Ruler playStep={step} />
            <span />
          </div>
          {track.rows.map((row, r) => {
            const count = kitCount(track.kit, row.piece);
            const name = DRUM_PIECES[row.piece];
            return (
              <div
                key={row.piece}
                className={count ? 'grid-row' : 'grid-row missing'}
                title={count ? undefined : `${kitLabel(track.kit)} has no ${name.toLowerCase()}`}
              >
                <span className="row-label">
                  <b>{name}</b>
                  {count > 1 && (
                    <Stepper
                      label={`${name} sample`}
                      value={row.variant + 1}
                      min={1}
                      max={count}
                      onChange={(v) => {
                        setRow(r, { variant: v - 1 });
                        previewDrum(track, { ...row, variant: v - 1 });
                      }}
                    />
                  )}
                  {!count && <em>not in kit</em>}
                </span>
                <div className="cells" role="group" aria-label={`${name} steps`}>
                  <BeatGroups>
                    {row.steps.slice(off, off + STEPS_PER_BAR).map((on, i) => (
                      <button
                        key={i}
                        type="button"
                        className={cellClass(on, i, step)}
                        aria-pressed={on}
                        aria-label={`${name} step ${i + 1}`}
                        onClick={() => {
                          setRow(r, { steps: row.steps.map((s, j) => (j === off + i ? !s : s)) });
                          if (!on) previewDrum(track, row);
                        }}
                      />
                    ))}
                  </BeatGroups>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${name} row`}
                  title="Remove this drum"
                  onClick={() => onChange({ rows: track.rows.filter((_, i) => i !== r) })}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div className="editor-footer">
        <label>
          Add drum{' '}
          <select
            value=""
            onChange={(e) =>
              e.target.value &&
              onChange({
                rows: [...track.rows, { piece: e.target.value, variant: 0, steps: emptySteps(track.bars) }],
              })
            }
          >
            <option value="">Choose…</option>
            {unused.map((p) => (
              <option key={p} value={p} disabled={!kitCount(track.kit, p)}>
                {DRUM_PIECES[p]}
                {kitCount(track.kit, p) ? '' : ' (not in this kit)'}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn"
          onClick={() => onChange({ rows: track.rows.map((r) => ({ ...r, steps: r.steps.map(() => false) })) })}
        >
          Clear pattern
        </button>
      </div>
    </>
  );
}
