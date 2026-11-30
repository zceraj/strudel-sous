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
  it('adds a Snare drum track from the Percussion category', async () => {
    const percussion = screen.getByRole('region', { name: 'Percussion' });
    await userEvent.click(within(percussion).getByRole('button', { name: '+ Snare drum' }));
    expect(screen.getAllByTestId('track')).toHaveLength(2);
    expect(screen.getByText('Snare drum')).toBeInTheDocument();
    // New tracks start empty: all 8 steps off, and the code layers both tracks.
    const steps = within(screen.getAllByTestId('track')[1]).getAllByRole('button', { name: /step/i });
    expect(steps).toHaveLength(8);
    steps.forEach((step) => expect(step).toHaveAttribute('aria-pressed', 'false'));
    expect(code()).toHaveTextContent('stack(');
  });
});

describe('F7: toggling a step updates the grid and the code', () => {
  it('turns step 2 on', async () => {
    const step = within(screen.getAllByTestId('track')[0]).getByRole('button', { name: 'Step 2' });
    expect(step).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(step);
    expect(step).toHaveAttribute('aria-pressed', 'true');
    expect(code()).toHaveTextContent('s("~ bd ~ ~ ~ ~ ~ ~")');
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

describe('the code panel can be collapsed', () => {
  it('hides and shows the code with the toggle button', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Hide code' }));
    expect(code()).not.toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Show code' }));
    expect(code()).toBeVisible();
  });
});

describe('navigation bar', () => {
  it('shows the app name and marks Workspace as the current page', () => {
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(screen.getByRole('heading', { name: 'Strudel Sous' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Workspace' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows the not-yet-built pages as disabled', () => {
    const nav = screen.getByRole('navigation', { name: 'Main' });
    for (const name of ['My Projects', 'Tutorial', 'Community', 'Contact']) {
      expect(within(nav).getByText(name)).toHaveAttribute('aria-disabled', 'true');
    }
  });
});
