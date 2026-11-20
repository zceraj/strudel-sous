import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/components/App';

// The audio engine needs a real browser + user gesture, so stub it out in component tests.
vi.mock('../../src/controller/strudelEngine', () => ({ play: vi.fn(), stop: vi.fn() }));

describe('App (hello world)', () => {
  it('renders the main panels', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /strudel sous/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/block palette/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/workspace/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/generated strudel code/i)).toBeInTheDocument();
  });
});

describe('FR: code panel stays in sync with the visual workspace', () => {
  it('adds a track from the palette and shows it in the code', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /\+ snare/i }));
    expect(screen.getAllByTestId('track')).toHaveLength(2);
    expect(screen.getByTestId('generated-code')).toHaveTextContent('stack(');
  });

  it('toggling a step updates the generated code', async () => {
    render(<App />);
    const firstTrack = screen.getAllByTestId('track')[0];
    await userEvent.click(within(firstTrack).getByRole('button', { name: 'Step 2' }));
    expect(screen.getByTestId('generated-code')).toHaveTextContent('s("bd bd ~ ~ bd ~ ~ ~")');
  });
});

describe.todo('FR: drag-and-drop sound/effect/pattern blocks');
describe.todo('FR: sliders, dropdowns, and note pickers replace typed values');
describe.todo('FR: editable code panel syncs back to blocks');
describe.todo('FR: friendly error messages');
