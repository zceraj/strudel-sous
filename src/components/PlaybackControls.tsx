import './PlaybackControls.css';

interface Props {
  bpm: number;
  onBpmChange: (bpm: number) => void;
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
  error: string | null;
}

/** Toolbar: a short note on the left, tempo and the Play / Stop button on the right. */
export default function PlaybackControls({ bpm, onBpmChange, playing, onPlay, onStop, error }: Props) {
  return (
    <div className="toolbar" aria-label="Playback controls">
      {error ? (
        <p className="toolbar-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="hint">The first Play loads the sound libraries, so it can take a few seconds.</p>
      )}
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
