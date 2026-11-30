import { useEffect, useMemo, useRef, useState } from 'react';
import { STEPS } from './catalog';
import { programLines, programText } from './codegen';
import { DrumEditor, PianoRoll, SoundsEditor } from './Editors';
import { NEW_TRACK, demoTracks } from './factories';
import { CodeView, Library, NewTrackPicker, TrackList } from './Panels';
import { TYPE_INFO, subtitle } from './trackInfo';
import { play, stop } from './engine';
import type { DrumTrack, InstrumentTrack, ProtoTrack, SoundsTrack, TrackType } from './types';
import './prototype.css';

/**
 * Instrument-representation prototype, laid out like GarageBand:
 * library (left) · tracks (top) · editor for the selected track (bottom) · code (right).
 */
export default function PrototypeApp() {
  const [tracks, setTracks] = useState<ProtoTrack[]>(demoTracks);
  const [selectedId, setSelectedId] = useState<string | null>(() => tracks[0]?.id ?? null);
  const [bpm, setBpm] = useState(110);
  const [playing, setPlaying] = useState(false);
  const [playStep, setPlayStep] = useState(-1);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef(0);

  const lines = useMemo(() => programLines(tracks, bpm, STEPS), [tracks, bpm]);
  const code = useMemo(() => programText(lines), [lines]);
  const selected = tracks.find((t) => t.id === selectedId);

  const updateTrack = (id: string, changes: Partial<ProtoTrack>) =>
    setTracks((ts) => ts.map((t) => (t.id === id ? ({ ...t, ...changes } as ProtoTrack) : t)));

  const addTrack = (type: TrackType) => {
    const t = NEW_TRACK[type]();
    setTracks((ts) => [...ts, t]);
    setSelectedId(t.id);
    setPicking(false);
  };

  const removeTrack = (id: string) => {
    setTracks((ts) => ts.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handlePlay = async () => {
    setError(null);
    try {
      await play(code);
      startedAt.current = performance.now();
      setPlaying(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleStop = () => {
    stop();
    setPlaying(false);
  };

  // While playing, re-send the code whenever it changes so edits are heard immediately.
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => play(code).catch((e) => setError(String(e))), 150);
    return () => clearTimeout(id);
  }, [code, playing]);

  // Approximate playhead from elapsed time (good enough for a prototype).
  useEffect(() => {
    if (!playing) {
      setPlayStep(-1);
      return;
    }
    let frame = 0;
    const tick = () => {
      const cycles = ((performance.now() - startedAt.current) / 1000) * (bpm / 4 / 60);
      setPlayStep(Math.floor(cycles * STEPS) % STEPS);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, bpm]);

  const change = (changes: Partial<ProtoTrack>) => selected && updateTrack(selected.id, changes);

  return (
    <div className="proto">
      <header className="proto-nav">
        <h1>Strudel Sous</h1>
        <span className="proto-badge">Instrument prototype</span>
      </header>

      <div className="proto-toolbar">
        <button
          type="button"
          className="transport"
          onClick={playing ? handleStop : handlePlay}
          aria-label={playing ? 'Stop' : 'Play'}
        >
          {playing ? '■' : '▶'}
        </button>
        <label>
          Tempo{' '}
          <input
            type="range"
            min={60}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo"
          />{' '}
          {bpm} BPM
        </label>
        <button type="button" className="primary" onClick={() => setPicking(true)}>
          + New track
        </button>
        {error && <span role="alert">{error}</span>}
        <span className="hint toolbar-hint">First play loads the sound libraries, so it can take a few seconds.</span>
      </div>

      <main className="proto-main">
        <aside className="proto-panel library" aria-label="Library">
          <h2>Library</h2>
          {selected && (
            <p className="lib-for">
              {TYPE_INFO[selected.type].icon} {TYPE_INFO[selected.type].label}
            </p>
          )}
          <Library key={selected?.id} track={selected} onChange={change} />
        </aside>

        <section className="proto-center">
          <div className="proto-panel tracks">
            <TrackList
              tracks={tracks}
              selectedId={selectedId}
              playStep={playStep}
              onSelect={setSelectedId}
              onChange={updateTrack}
              onRemove={removeTrack}
            />
            {tracks.length === 0 && <p className="hint">No tracks yet. Click “+ New track”.</p>}
          </div>

          <div className={`proto-panel editor-panel ${selected ? `type-${selected.type}` : ''}`} aria-label="Editor">
            {picking ? (
              <NewTrackPicker onPick={addTrack} onCancel={() => setPicking(false)} />
            ) : selected ? (
              <>
                <h2>
                  {selected.name} <small>{subtitle(selected)}</small>
                </h2>
                {selected.type === 'drums' && (
                  <DrumEditor track={selected} onChange={(c) => change(c as Partial<DrumTrack>)} playStep={playStep} />
                )}
                {selected.type === 'instrument' && (
                  <PianoRoll
                    track={selected}
                    onChange={(c) => change(c as Partial<InstrumentTrack>)}
                    playStep={playStep}
                  />
                )}
                {selected.type === 'sounds' && (
                  <SoundsEditor
                    track={selected}
                    onChange={(c) => change(c as Partial<SoundsTrack>)}
                    playStep={playStep}
                  />
                )}
              </>
            ) : (
              <p className="hint">Select a track to edit it.</p>
            )}
          </div>
        </section>

        <aside className="proto-panel code" aria-label="Generated Strudel code">
          <h2>Strudel code</h2>
          <CodeView lines={lines} selectedId={selectedId} />
        </aside>
      </main>
    </div>
  );
}
