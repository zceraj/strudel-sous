import { DRUM_KITS, INSTRUMENT_GROUPS } from '../model';
import './Palette.css';

interface Props {
  /** spec = "drums" or "instrument:<id>" (see createTrackFromSpec). */
  onAdd: (spec: string) => void;
}

export const DRAG_TYPE = 'text/plain';

function Tile({
  spec,
  label,
  sub,
  color,
  onAdd,
}: {
  spec: string;
  label: string;
  sub?: string;
  color: string;
  onAdd: Props['onAdd'];
}) {
  return (
    <button
      type="button"
      className={`tile ${color}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, spec);
        e.dataTransfer.effectAllowed = 'copy';
        e.currentTarget.classList.add('dragging');
      }}
      onDragEnd={(e) => e.currentTarget.classList.remove('dragging')}
      onClick={() => onAdd(spec)}
      aria-label={`Add ${label} track`}
    >
      <b>{label}</b>
      {sub && <small>{sub}</small>}
    </button>
  );
}

/** Sidebar: the drum kit, then every instrument grouped by type. Drag a tile onto the tracks, or click it. */
export default function Palette({ onAdd }: Props) {
  return (
    <aside className="panel palette" aria-label="Instruments">
      <p className="hint">Drag onto the tracks, or click to add.</p>
      <div className="palette-body">
        <section className="pal-group" aria-label="Drums">
          <h2 className="label">Drums</h2>
          <Tile
            spec="drums"
            label="Drum Kit"
            sub={`${Object.keys(DRUM_KITS).length} kits`}
            color="type-drums"
            onAdd={onAdd}
          />
        </section>
        {INSTRUMENT_GROUPS.map((g) => (
          <section key={g.category} className="pal-group" aria-label={g.label}>
            <h2 className="label">{g.label}</h2>
            {g.instruments.map((i) => (
              <Tile key={i.id} spec={`instrument:${i.id}`} label={i.label} color={`cat-${g.category}`} onAdd={onAdd} />
            ))}
          </section>
        ))}
      </div>
    </aside>
  );
}
