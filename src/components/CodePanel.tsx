import { useState } from 'react';
import type { CodeLine } from '../model';
import './CodePanel.css';

/** Mid-size screens (matches the 761–1100px rule in App.css): no room for the code beside the workspace. */
const CRAMPED = '(min-width: 761px) and (max-width: 1100px)';
const cramped = () => typeof window !== 'undefined' && !!window.matchMedia?.(CRAMPED).matches;

interface Props {
  lines: CodeLine[];
  /** Lines from this track are highlighted. */
  selectedId: string | null;
}

/**
 * Shows the Strudel code generated from the workspace so users can connect what they build to the language.
 * Can be collapsed to a narrow strip to give the workspace more room. On mid-size screens it starts
 * collapsed and opens over the workspace; on phones it sits below the workspace.
 * TODO: make editable (CodeMirror / @strudel/codemirror) with two-way sync back to the model (F23).
 */
export default function CodePanel({ lines, selectedId }: Props) {
  const [open, setOpen] = useState(() => !cramped());
  const label = open ? 'Hide code' : 'Show code';

  return (
    <aside
      className={open ? 'panel code-panel' : 'panel code-panel collapsed'}
      aria-label="Generated Strudel code"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open && cramped()) setOpen(false);
      }}
    >
      <div className="code-panel-header">
        <button
          type="button"
          className="code-panel-toggle"
          aria-expanded={open}
          aria-controls="generated-code"
          aria-label={label}
          title={label}
          onClick={() => setOpen(!open)}
        >
          {open ? '»' : '«'}
        </button>
        <h2>Strudel code</h2>
      </div>
      <pre id="generated-code" data-testid="generated-code" hidden={!open}>
        {lines.map((l, i) => {
          const cls = [l.text.trim().startsWith('//') && 'comment', l.trackId && l.trackId === selectedId && 'hl'];
          return (
            <code key={i} className={cls.filter(Boolean).join(' ') || undefined}>
              {l.text}
              {'\n'}
            </code>
          );
        })}
      </pre>
      {open && (
        <p className="code-note">This updates as you edit. The highlighted lines belong to the selected track.</p>
      )}
    </aside>
  );
}
