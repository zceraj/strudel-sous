interface Props {
  code: string;
}

/**
 * Shows the Strudel code generated from the workspace so users can connect what they build to the language.
 * TODO: make editable (CodeMirror / @strudel/codemirror) with two-way sync back to the model.
 */
export default function CodePanel({ code }: Props) {
  return (
    <aside className="panel code-panel" aria-label="Generated Strudel code">
      <h2>Strudel code</h2>
      <pre data-testid="generated-code">
        <code>{code}</code>
      </pre>
    </aside>
  );
}
