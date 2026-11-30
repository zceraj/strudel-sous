import { useState } from 'react';
import './CodePanel.css';

interface Props {
  code: string;
}

/**
 * Shows the Strudel code generated from the workspace so users can connect what they build to the language.
 * Can be collapsed to a narrow strip to give the workspace more room.
 * TODO: make editable (CodeMirror / @strudel/codemirror) with two-way sync back to the model.
 */
export default function CodePanel({ code }: Props) {
  const [open, setOpen] = useState(true);

  return (
    <aside className={open ? 'panel code-panel' : 'panel code-panel collapsed'} aria-label="Generated Strudel code">
      <div className="code-panel-header">
        <button
          type="button"
          className="code-panel-toggle"
          aria-expanded={open}
          aria-controls="generated-code"
          aria-label={open ? 'Hide code' : 'Show code'}
          title={open ? 'Hide code' : 'Show code'}
          onClick={() => setOpen(!open)}
        >
          {open ? '»' : '«'}
        </button>
        <h2>Strudel code</h2>
      </div>
      <pre id="generated-code" data-testid="generated-code" hidden={!open}>
        <code>{code}</code>
      </pre>
    </aside>
  );
}
