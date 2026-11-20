import type { Track } from '../model';
import TrackRow from './TrackRow';

interface Props {
  tracks: Track[];
  onUpdateTrack: (id: string, changes: Partial<Track>) => void;
  onRemoveTrack: (id: string) => void;
}

/** Main editing area: one row per track, laid out like a timeline. */
export default function Workspace({ tracks, onUpdateTrack, onRemoveTrack }: Props) {
  return (
    <section className="panel workspace" aria-label="Workspace">
      <h2>Tracks</h2>
      {tracks.length === 0 && <p className="placeholder">Add a sound from the palette to start a track.</p>}
      {tracks.map((t) => (
        <TrackRow key={t.id} track={t} onChange={(c) => onUpdateTrack(t.id, c)} onRemove={() => onRemoveTrack(t.id)} />
      ))}
    </section>
  );
}
