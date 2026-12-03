import { useState } from 'react';
import { usePlayback } from '../controller/usePlayback';
import { useProject } from '../controller/useProject';
import { addToSection, createTrackFromSpec, isSong, locate, programLines, sectionById, setPart } from '../model';
import CodePanel from './CodePanel';
import Editor from './Editor';
import NavBar from './NavBar';
import Palette from './Palette';
import PlaybackControls from './PlaybackControls';
import SongBar from './SongBar';
import TrackList from './TrackList';
import './App.css';

export default function App() {
  const { project, lines, addTrack, updateTrack, removeTrack, updateSong, setBpm, clearTracks } = useProject();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = project.tracks.find((t) => t.id === selectedId);

  // The song: the selected place in the arrangement, and whether only that section plays (on repeat).
  const [songIndex, setSongIndex] = useState(0);
  const [loopSection, setLoopSection] = useState(false);
  const index = Math.max(0, Math.min(songIndex, project.arrangement.length - 1));
  const section = isSong(project) ? sectionById(project, project.arrangement[index]) : undefined;
  const only = loopSection && section ? { index, sectionId: section.id } : undefined;

  // What plays (and what the code panel shows): the whole song, or just the looping section.
  const playLines = only ? programLines(project, { section: only.sectionId }) : lines;
  const playCode = playLines.map((l) => l.text).join('\n');
  const playback = usePlayback(playCode, (cycle) => locate(project, cycle, only));

  const add = (spec: string) => {
    const track = createTrackFromSpec(spec);
    addTrack(track);
    // In a song, a new track plays in the section you are looking at.
    if (section) updateSong((p) => addToSection(p, section.id, track.id));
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
        canClear={project.tracks.length > 0 || isSong(project)}
        onClear={() => {
          clearTracks();
          setSelectedId(null);
          setSongIndex(0);
          setLoopSection(false);
        }}
      />
      <main className="app-main">
        <Palette onAdd={add} />
        <div className="app-center">
          <SongBar
            project={project}
            index={index}
            onIndex={setSongIndex}
            onChange={updateSong}
            loopSection={loopSection}
            onLoopSection={setLoopSection}
            position={playback.position}
          />
          <TrackList
            tracks={project.tracks}
            selectedId={selectedId}
            position={playback.position}
            onSelect={setSelectedId}
            onChange={updateTrack}
            onRemove={remove}
            onAdd={add}
            section={section}
            onPart={section && ((trackId, bars) => updateSong((p) => setPart(p, section.id, trackId, bars)))}
          />
          <Editor
            track={selected}
            onChange={(c) => selected && updateTrack(selected.id, c)}
            position={playback.position}
          />
        </div>
        <CodePanel lines={playLines} selectedId={selectedId} />
      </main>
    </div>
  );
}
