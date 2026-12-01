import { useState } from 'react';
import './PlaybackControls.css';

interface Props {
  bpm: number;
  onBpmChange: (bpm: number) => void;
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
  error: string | null;
  /** Remove every track. Disabled when there is nothing to clear. */
  onClear: () => void;
  canClear: boolean;
}

/** Toolbar: a short note on the left, tempo and the Play / Stop button on the right. */
export default function PlaybackControls({
  bpm,
  onBpmChange,
  playing,
  onPlay,
  onStop,
  error,
  onClear,
  canClear,
}: Props) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="toolbar" aria-label="Playback controls">
      <div className="toolbar-left">
        {confirming ? (
          <span className="clear-confirm" role="group" aria-label="Confirm clear">
            Remove every track? This can&apos;t be undone.
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                onClear();
                setConfirming(false);
              }}
            >
              Clear all
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="btn"
            disabled={!canClear}
            title="Remove every track and start again"
            onClick={() => setConfirming(true)}
          >
            Clear workspace
          </button>
        )}
        {error && (
          <p className="toolbar-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <label className="tempo" title="Tempo in beats per minute">
        Tempo
        <input
          type="range"
          min={60}
          max={180}
          value={bpm}
          onChange={(e) => onBpmChange(Number(e.target.value))}
          aria-label="Tempo"
          title="Tempo in beats per minute"
        />
        <output>{bpm} BPM</output>
      </label>
      <button
        type="button"
        className="transport"
        onClick={playing ? onStop : onPlay}
        aria-label={playing ? 'Stop' : 'Play'}
        title={playing ? 'Stop playback' : 'Play all tracks'}
      >
        <svg viewBox="0 0 14 14" aria-hidden="true">
          {playing ? <rect x="2" y="2" width="10" height="10" rx="1" /> : <path d="M3 1.5v11l9.5-5.5z" />}
        </svg>
      </button>
    </div>
  );
}
