/**
 * Instrument shelf for adding tracks. Groups instruments and exposes drag-and-drop or click-based creation.
 */
import { useState } from 'react';
import { DRUM_KITS, INSTRUMENT_GROUPS } from '../model';
import Icon, { type IconName } from './Icon';
import './Palette.css';

interface Props {
  onAdd: (spec: string) => void;
}
export const DRAG_TYPE = 'text/plain';
function Tile({
  spec,
  label,
  sub,
  color,
  icon,
  onAdd,
}: {
  spec: string;
  label: string;
  sub?: string;
  color: string;
  icon: IconName;
  onAdd: Props['onAdd'];
}) {
  return (
    <button
      type="button"
      className={'tile ' + color}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, spec);
        e.dataTransfer.effectAllowed = 'copy';
        e.currentTarget.classList.add('dragging');
      }}
      onDragEnd={(e) => e.currentTarget.classList.remove('dragging')}
      onClick={() => onAdd(spec)}
      aria-label={'Add ' + label + ' track'}
      title={'Click to add ' + label + ', or drag it into the tracks'}
    >
      <span className="tile-icon">
        <Icon name={icon} />
      </span>
      <span className="tile-copy">
        <b>{label}</b>
        {sub && <small>{sub}</small>}
      </span>
      <span className="tile-add" aria-hidden="true">
        +
      </span>
    </button>
  );
}
interface ShelfGroup {
  category: string;
  label: string;
  groupId?: string;
  instruments: { id: string; label: string }[];
}
const strings = INSTRUMENT_GROUPS.find((g) => g.category === 'strings')!;
const categories: ShelfGroup[] = [
  { ...strings, groupId: 'guitar', label: 'Guitar', instruments: strings.instruments.filter((i) => i.id === 'guitar') },
  { category: 'drums', label: 'Drums', instruments: [{ id: 'drums', label: 'Drum Kit' }] },
  ...['keys', 'synths'].map((category) => INSTRUMENT_GROUPS.find((g) => g.category === category)!),
  { ...strings, instruments: strings.instruments.filter((i) => i.id !== 'guitar') },
  ...['winds', 'mallets'].map((category) => INSTRUMENT_GROUPS.find((g) => g.category === category)!),
];
/** Groups available sounds and reports selected or dragged instruments to the parent. */
export default function Palette({ onAdd }: Props) {
  const [search, setSearch] = useState('');
  const [closed, setClosed] = useState<Record<string, boolean>>({ mallets: true, winds: true, strings: true });
  const query = search.trim().toLowerCase();
  const shown = categories
    .map((g) => ({
      ...g,
      instruments: g.instruments.filter((i) =>
        (i.label + ' ' + g.label + ' ' + g.category).toLowerCase().includes(query),
      ),
    }))
    .filter((g) => g.instruments.length);
  const count = shown.reduce((n, g) => n + g.instruments.length, 0);
  return (
    <aside className="panel palette" aria-label="Instruments">
      <div className="panel-heading">
        <span className="eyebrow">Your sound shelf</span>
        <h2>Instruments</h2>
      </div>
      <p className="hint">Click to add. Drag if you like.</p>
      <div className="instrument-search">
        <Icon name="search" />
        <input
          type="search"
          aria-label="Search instruments"
          placeholder="Find a sound…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (e.target.value) setClosed({});
          }}
        />
        {search && (
          <button type="button" aria-label="Clear instrument search" onClick={() => setSearch('')}>
            <Icon name="close" />
          </button>
        )}
      </div>
      <div className="palette-body">
        {shown.map((g) => {
          const groupId = g.groupId ?? g.category;
          const expanded = !closed[groupId];
          const icon = g.category as IconName;
          return (
            <section
              className={'pal-group ' + (g.category === 'drums' ? 'type-drums' : 'cat-' + g.category)}
              key={groupId}
              aria-label={g.label}
            >
              <button
                type="button"
                className="category-toggle"
                aria-expanded={expanded}
                aria-controls={'category-' + groupId}
                onClick={() => setClosed((p) => ({ ...p, [groupId]: !p[groupId] }))}
              >
                <Icon name={icon} />
                <span>{g.label}</span>
                <small>{g.instruments.length}</small>
                <Icon name="chevron" className={expanded ? 'turned' : ''} />
              </button>
              <div className="category-tiles" id={'category-' + groupId} hidden={!expanded}>
                {g.instruments.map((i) => (
                  <Tile
                    key={i.id}
                    spec={g.category === 'drums' ? 'drums' : 'instrument:' + i.id}
                    label={i.label}
                    sub={g.category === 'drums' ? Object.keys(DRUM_KITS).length + ' drum machines' : undefined}
                    color={g.category === 'drums' ? 'type-drums' : 'cat-' + g.category}
                    icon={icon}
                    onAdd={onAdd}
                  />
                ))}
              </div>
            </section>
          );
        })}
        {!count && (
          <div className="search-empty">
            <Icon name="search" />
            <h3>No sounds found</h3>
            <p>Try “piano”, “synth” or an instrument family.</p>
            <button type="button" className="btn" onClick={() => setSearch('')}>
              Show all instruments
            </button>
          </div>
        )}
      </div>
      <p className="shelf-note">
        <Icon name="note" />A track is one musical layer.
      </p>
    </aside>
  );
}
