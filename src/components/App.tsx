import { useState } from 'react';
import { usePlayback } from '../controller/usePlayback';
import { useProject } from '../controller/useProject';
import { createTrackFromSpec } from '../model';
import CodePanel from './CodePanel';
import Editor from './Editor';
import NavBar from './NavBar';
import Palette from './Palette';
import PlaybackControls from './PlaybackControls';
import TrackList from './TrackList';
import './App.css';

export default function App() {
  const { project, lines, code, addTrack, updateTrack, removeTrack, setBpm, clearTracks } = useProject();
  const playback = usePlayback(code);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = project.tracks.find((t) => t.id === selectedId);

  const add = (spec: string) => {
    const track = createTrackFromSpec(spec);
    addTrack(track);
    setSelectedId(track.id);
  };

  const remove = (id: string) => {
    removeTrack(id);
    if (id === selectedId) setSelectedId(null);
  };

  return (
    <div className="app">
      <NavBar />
      <PlaybackControls
        bpm={project.bpm}
        onBpmChange={setBpm}
        playing={playback.playing}
        onPlay={playback.start}
        onStop={playback.stop}
        error={playback.error}
        canClear={project.tracks.length > 0}
        onClear={() => {
          clearTracks();
          setSelectedId(null);
        }}
      />
      <main className="app-main">
        <Palette onAdd={add} />
        <div className="app-center">
          <TrackList
            tracks={project.tracks}
            selectedId={selectedId}
            playStep={playback.position?.step ?? null}
            onSelect={setSelectedId}
            onChange={updateTrack}
            onRemove={remove}
            onAdd={add}
          />
          <Editor
            track={selected}
            onChange={(c) => selected && updateTrack(selected.id, c)}
            position={playback.position}
          />
        </div>
        <CodePanel lines={lines} selectedId={selectedId} />
      </main>
    </div>
  );
}
