import './PlaybackControls.css';
import { useState } from 'react';
import { play, stop } from '../controller/strudelEngine';

interface Props {
  code: string;
  cpm: number;
  onCpmChange: (cpm: number) => void;
}

export default function PlaybackControls({ code, cpm, onCpmChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePlay = async () => {
    try {
      setError(null);
      await play(code);
      setPlaying(true);
    } catch (e) {
      // TODO: translate Strudel errors into beginner-friendly messages.
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleStop = () => {
    stop();
    setPlaying(false);
  };

  return (
    <div className="playback" aria-label="Playback controls">
      <button type="button" onClick={handlePlay}>
        {playing ? 'Update' : 'Play'}
      </button>
      <button type="button" onClick={handleStop} disabled={!playing}>
        Stop
      </button>
      <label>
        Tempo
        <input
          type="range"
          min={10}
          max={80}
          value={cpm}
          onChange={(e) => onCpmChange(Number(e.target.value))}
          aria-label="Tempo"
        />
        {cpm} cpm
      </label>
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
