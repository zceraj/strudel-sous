import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/components/App';
import { play, stop } from '../../src/controller/strudelEngine';

// Audio needs a real browser, so replace the Strudel engine with fakes we can inspect.
vi.mock('../../src/controller/strudelEngine', () => ({ play: vi.fn(), stop: vi.fn() }));

const code = () => screen.getByTestId('generated-code');

beforeEach(() => {
  vi.clearAllMocks();
  render(<App />);
});

describe('F6: adding an instrument creates a track', () => {
  it('adds a Snare track to the workspace and the code', async () => {
    await userEvent.click(screen.getByRole('button', { name: '+ Snare' }));
    expect(screen.getAllByTestId('track')).toHaveLength(2);
    expect(screen.getByText('Snare')).toBeInTheDocument();
    expect(code()).toHaveTextContent('sd');
  });
});

describe('F7: toggling a step updates the grid and the code', () => {
  it('turns step 2 on', async () => {
    const step = within(screen.getAllByTestId('track')[0]).getByRole('button', { name: 'Step 2' });
    expect(step).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(step);
    expect(step).toHaveAttribute('aria-pressed', 'true');
    expect(code()).toHaveTextContent('s("bd bd ~ ~ bd ~ ~ ~")');
  });
});

describe('F13: the code panel follows visual changes without typing', () => {
  it('removes a muted track from the code', async () => {
    await userEvent.click(screen.getByRole('checkbox', { name: /mute/i }));
    expect(code()).toHaveTextContent('silence');
  });

  it('updates the tempo in the code when the slider moves', () => {
    fireEvent.change(screen.getByRole('slider', { name: 'Tempo' }), { target: { value: '45' } });
    expect(code()).toHaveTextContent('setcpm(45)');
  });

  it('has no text box the user has to type code into', () => {
    expect(within(screen.getByLabelText('Generated Strudel code')).queryByRole('textbox')).not.toBeInTheDocument();
  });
});

describe('F11: Play and Stop control playback', () => {
  it('Play sends the generated code to Strudel', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(play).toHaveBeenCalledWith(code().textContent);
  });

  it('Stop stops playback', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(stop).toHaveBeenCalled();
  });
});
