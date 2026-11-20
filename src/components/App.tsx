import { useProject } from '../controller/useProject';
import BlockPalette from './BlockPalette';
import CodePanel from './CodePanel';
import PlaybackControls from './PlaybackControls';
import Workspace from './Workspace';

export default function App() {
  const { project, code, addTrack, updateTrack, removeTrack, setCpm } = useProject();

  return (
    <div className="app">
      <header className="app-header">
        <h1>Strudel Sous</h1>
        <PlaybackControls code={code} cpm={project.cpm} onCpmChange={setCpm} />
      </header>
      <main className="app-main">
        <BlockPalette onAddTrack={addTrack} />
        <Workspace tracks={project.tracks} onUpdateTrack={updateTrack} onRemoveTrack={removeTrack} />
        <CodePanel code={code} />
      </main>
    </div>
  );
}
