import {
  SECTION_BAR_OPTIONS,
  STEPS_PER_BAR,
  addSection,
  isSong,
  moveInSong,
  removeFromSong,
  renameSection,
  repeatSection,
  sectionById,
  setSectionBars,
  songBars,
  startSong,
  type PlayPosition,
  type Project,
} from '../model';
import { Select } from './EditorParts';
import './SongBar.css';

interface Props {
  project: Project;
  /** Selected place in the arrangement. */
  index: number;
  onIndex: (index: number) => void;
  onChange: (change: (p: Project) => Project) => void;
  /** Play only the selected section, on repeat. */
  loopSection: boolean;
  onLoopSection: (on: boolean) => void;
  position: PlayPosition | null;
}

const barsLabel = (n: number) => `${n} bar${n > 1 ? 's' : ''}`;

/**
 * The song: its sections in order, as blocks as wide as they are long (like a DAW's arrangement),
 * and the tools for the selected section. With no sections, an invitation to start one.
 */
export default function SongBar({ project, index, onIndex, onChange, loopSection, onLoopSection, position }: Props) {
  if (!isSong(project)) {
    return (
      <section className="panel song-bar" aria-label="Song">
        <p className="hint">
          Right now every track loops together. To build a whole song, split it into sections (intro, verse, drop…) and
          choose which tracks play in each.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            onChange(startSong);
            onIndex(0);
          }}
        >
          Make a song
        </button>
      </section>
    );
  }

  const section = sectionById(project, project.arrangement[index]);
  const total = songBars(project);
  const unique = [...new Set(project.arrangement)].flatMap((id) => sectionById(project, id) ?? []);
  const at = index + 1; // new sections go right after the selected one
  const song = position?.song;
  const step = position?.step ?? 0;

  return (
    <section className="panel song-bar" aria-label="Song">
      <div className="song-head">
        <h2 className="label">Song</h2>
        <span className="song-length">{barsLabel(total)}</span>
        <select
          className="song-add"
          value=""
          aria-label="Add section"
          onChange={(e) => {
            const v = e.target.value;
            if (!v) return;
            if (v === 'new') onChange((p) => addSection(p, at));
            else if (v === 'copy') onChange((p) => addSection(p, at, section?.id));
            else onChange((p) => repeatSection(p, v.slice('repeat:'.length), at));
            onIndex(at);
          }}
        >
          <option value="">+ Add section…</option>
          <option value="new">New empty section</option>
          {section && <option value="copy">New section, copied from {section.name}</option>}
          {unique.map((s) => (
            <option key={s.id} value={`repeat:${s.id}`}>
              Play {s.name} again
            </option>
          ))}
        </select>
      </div>

      <div>
        <ol className="song-lane" aria-label="Sections in order">
          {project.arrangement.map((id, i) => {
            const s = sectionById(project, id);
            if (!s) return null;
            const playing = song?.index === i;
            return (
              <li key={`${id}-${i}`} style={{ flexGrow: s.bars }}>
                <button
                  type="button"
                  aria-pressed={i === index}
                  className={playing ? 'playing' : undefined}
                  aria-label={`${s.name}, ${barsLabel(s.bars)}${playing ? ', playing' : ''}`}
                  onClick={() => onIndex(i)}
                >
                  <b>{s.name}</b>
                  <small>{barsLabel(s.bars)}</small>
                </button>
                {playing && song && (
                  // The playhead, inside the block that is playing: bar and step within the section.
                  <span
                    className="song-playhead"
                    data-testid="song-playhead"
                    aria-hidden="true"
                    style={{ left: `${((song.bar * STEPS_PER_BAR + step) / (s.bars * STEPS_PER_BAR)) * 100}%` }}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {section && (
        <div className="section-tools" role="group" aria-label={`${section.name} section`}>
          <label>
            Name{' '}
            <input
              type="text"
              value={section.name}
              maxLength={24}
              onChange={(e) => onChange((p) => renameSection(p, section.id, e.target.value))}
            />
          </label>
          <Select
            label="Length"
            value={section.bars}
            options={SECTION_BAR_OPTIONS.map((n) => [n, barsLabel(n)])}
            onChange={(bars) => onChange((p) => setSectionBars(p, section.id, bars))}
          />
          <span className="section-move">
            <button
              type="button"
              className="btn"
              disabled={index === 0}
              aria-label="Move earlier in the song"
              title="Move earlier in the song"
              onClick={() => {
                onChange((p) => moveInSong(p, index, -1));
                onIndex(index - 1);
              }}
            >
              ←
            </button>
            <button
              type="button"
              className="btn"
              disabled={index === project.arrangement.length - 1}
              aria-label="Move later in the song"
              title="Move later in the song"
              onClick={() => {
                onChange((p) => moveInSong(p, index, 1));
                onIndex(index + 1);
              }}
            >
              →
            </button>
          </span>
          <button
            type="button"
            className="btn"
            aria-pressed={loopSection}
            title="Play only this section, over and over, while you work on it"
            onClick={() => onLoopSection(!loopSection)}
          >
            {loopSection ? '⟳ Looping this section' : '⟳ Loop this section'}
          </button>
          <button
            type="button"
            className="btn"
            title={
              project.arrangement.length === 1
                ? 'Remove the last section: the tracks go back to looping together'
                : 'Take this section out of the song'
            }
            onClick={() => {
              onChange((p) => removeFromSong(p, index));
              onIndex(Math.max(0, index - 1));
            }}
          >
            Remove from song
          </button>
        </div>
      )}
    </section>
  );
}
