import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PrototypeApp from '../../src/prototype/PrototypeApp';
import { play, stop } from '../../src/prototype/engine';

// Audio needs a real browser, so replace the Strudel engine with fakes we can inspect.
vi.mock('../../src/prototype/engine', () => ({ play: vi.fn(() => Promise.resolve()), stop: vi.fn() }));

// The code view puts a newline after every line, so trim to get the exact program.
const code = () => (screen.getByTestId('generated-code').textContent ?? '').trimEnd();
const trackList = () => screen.getByRole('list', { name: 'Tracks' });
const trackHead = (name: string) => within(trackList()).getByRole('button', { name: new RegExp(`^${name}`) });
const editor = () => screen.getByLabelText('Editor');
const library = () => screen.getByRole('complementary', { name: 'Library' });
const select = (name: string) => userEvent.click(trackHead(name));

beforeEach(() => {
  vi.clearAllMocks();
  // The demo song starts with: Drums (selected), Grand Piano, Synth Bass.
  render(<PrototypeApp />);
});

describe('F6: adding an instrument creates a new track', () => {
  it.each([
    ['Drum Kit', 'Drums'],
    ['Instrument', 'Grand Piano'],
    ['Sounds & Loops', 'Wind'],
  ])('%s', async (type, name) => {
    await userEvent.click(screen.getByRole('button', { name: '+ New track' }));
    const picker = screen.getByRole('dialog', { name: 'Choose a track type' });
    await userEvent.click(within(picker).getByRole('button', { name: new RegExp(type) }));

    const items = within(trackList()).getAllByRole('listitem');
    expect(items).toHaveLength(4);
    const added = items[3];
    expect(within(added).getByText(name)).toBeInTheDocument();
    // The new track is selected and its editor is open.
    expect(within(added).getByRole('button', { name: new RegExp(`^${name}`) })).toHaveAttribute('aria-current', 'true');
    expect(within(editor()).getByRole('heading', { name: new RegExp(name) })).toBeInTheDocument();
  });

  it('the picker can be cancelled without adding a track', async () => {
    await userEvent.click(screen.getByRole('button', { name: '+ New track' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(within(trackList()).getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('F7 / I4 / D4: toggling a step updates the cell and the code together', () => {
  it('turns a kick step on and off', async () => {
    const step = within(editor()).getByRole('button', { name: 'Kick step 2' });
    expect(step).toHaveAttribute('aria-pressed', 'false');
    expect(step).not.toHaveClass('on');
    expect(code()).toContain('[bd ~ ~ ~]');

    await userEvent.click(step);
    expect(step).toHaveAttribute('aria-pressed', 'true');
    expect(step).toHaveClass('on');
    expect(code()).toContain('[bd bd ~ ~]');

    await userEvent.click(step);
    expect(step).toHaveAttribute('aria-pressed', 'false');
    expect(code()).toContain('[bd ~ ~ ~]');
  });

  it('adds a note on the piano roll', async () => {
    await select('Grand Piano');
    await userEvent.click(within(editor()).getByRole('button', { name: 'D4 step 5' }));
    expect(within(editor()).getByRole('button', { name: 'D4 step 5' })).toHaveAttribute('aria-pressed', 'true');
    expect(code()).toMatch(/note\("[^"]*d4[^"]*"\)\.s\("piano"\)/);
  });
});

describe('F8 / I11: the editor shows controls that fit the instrument type', () => {
  it('percussion shows a drum grid and no pitch controls', () => {
    expect(within(editor()).getByRole('group', { name: 'Kick steps' })).toBeInTheDocument();
    expect(within(editor()).getByLabelText(/Add drum/)).toBeInTheDocument();
    expect(within(editor()).queryByRole('combobox', { name: /Key/ })).not.toBeInTheDocument();
    expect(within(editor()).queryByRole('combobox', { name: /Scale/ })).not.toBeInTheDocument();
  });

  it('a melodic instrument shows note/pitch controls and no drum controls', async () => {
    await select('Grand Piano');
    expect(within(editor()).getByRole('combobox', { name: /Key/ })).toBeInTheDocument();
    expect(within(editor()).getByRole('combobox', { name: /Scale/ })).toBeInTheDocument();
    expect(within(editor()).getByRole('group', { name: 'Octave' })).toBeInTheDocument();
    expect(within(editor()).getByRole('group', { name: 'C4 steps' })).toBeInTheDocument();
    expect(within(editor()).queryByLabelText(/Add drum/)).not.toBeInTheDocument();
    expect(within(editor()).queryByRole('group', { name: 'Kick steps' })).not.toBeInTheDocument();
  });

  it('synth-only controls appear for synths and not for sampled instruments', async () => {
    await select('Grand Piano');
    expect(within(editor()).queryByRole('slider', { name: /Grit/ })).not.toBeInTheDocument();
    await select('Synth Bass');
    expect(within(editor()).getByRole('slider', { name: /Grit/ })).toBeInTheDocument();
    expect(within(editor()).getByRole('slider', { name: /Wobble/ })).toBeInTheDocument();
  });

  it('the library lists sounds for the selected track type', async () => {
    expect(within(library()).getByRole('heading', { name: 'Popular kits' })).toBeInTheDocument();
    await select('Grand Piano');
    expect(within(library()).getByRole('region', { name: 'Keys' })).toBeInTheDocument();
    expect(within(library()).queryByRole('heading', { name: 'Popular kits' })).not.toBeInTheDocument();
  });
});

describe('F9: choosing a different sound updates the track and the code', () => {
  it('switching drum kits changes .bank()', async () => {
    expect(code()).toContain('.bank("RolandTR909")');
    await userEvent.click(within(library()).getByRole('button', { name: /^Roland TR808/ }));
    expect(within(library()).getByRole('button', { name: /^Roland TR808/ })).toHaveAttribute('aria-pressed', 'true');
    expect(code()).toContain('.bank("RolandTR808")');
    expect(code()).not.toContain('RolandTR909');
  });

  it('switching instrument within a category changes .s() and the track name', async () => {
    await select('Grand Piano');
    await userEvent.click(within(library()).getByRole('button', { name: 'Marimba' }));
    expect(trackHead('Marimba')).toBeInTheDocument();
    expect(code()).toContain('.s("marimba")');
    expect(code()).not.toContain('.s("piano")');
  });
});

describe('F10: changing parameters updates the value and the code', () => {
  it('tempo', () => {
    fireEvent.change(screen.getByRole('slider', { name: 'Tempo' }), { target: { value: '140' } });
    expect(screen.getByRole('slider', { name: 'Tempo' }).closest('label')).toHaveTextContent('140 BPM');
    expect(code()).toContain('setcpm(140/4)');
  });

  it('track volume', () => {
    fireEvent.change(screen.getByRole('slider', { name: 'Drums volume' }), { target: { value: '0.5' } });
    expect(screen.getByRole('slider', { name: 'Drums volume' })).toHaveValue('0.5');
    expect(code()).toMatch(/\.bank\("RolandTR909"\)\.gain\(0\.5\)/);
  });

  it('synth FM effect', async () => {
    await select('Synth Bass');
    fireEvent.change(within(editor()).getByRole('slider', { name: /Grit/ }), { target: { value: '2' } });
    expect(code()).toContain('.s("sawtooth").fm(2)');
  });
});

describe('F11: Play and Stop', () => {
  it('Play sends the generated code to Strudel, and Stop stops it', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(play).toHaveBeenCalledWith(code());
    await userEvent.click(await screen.findByRole('button', { name: 'Stop' }));
    expect(stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });

  it('shows an error if playback fails (I6)', async () => {
    vi.mocked(play).mockRejectedValueOnce(new Error('could not load samples'));
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('could not load samples');
  });
});

describe('I5: playback position is shown during playback', () => {
  it('highlights the current step while playing', async () => {
    const container = document.body;
    expect(container.querySelector('.cell.playing')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await waitFor(() => expect(container.querySelector('.cell.playing')).not.toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    await waitFor(() => expect(container.querySelector('.cell.playing')).toBeNull());
  });
});

describe('F12: mute and solo', () => {
  it('Mute removes only that track from what is played', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Mute Drums' }));
    expect(screen.getByRole('button', { name: 'Mute Drums' })).toHaveAttribute('aria-pressed', 'true');
    expect(code()).not.toContain('// Drums');
    expect(code()).toContain('// Grand Piano');
    expect(code()).toContain('// Synth Bass');
  });

  it('Solo plays only the soloed track', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Solo Synth Bass' }));
    expect(code()).toContain('// Synth Bass');
    expect(code()).not.toContain('// Drums');
    expect(code()).not.toContain('// Grand Piano');
  });

  it('the playing code follows mute changes while playing', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    await userEvent.click(screen.getByRole('button', { name: 'Mute Grand Piano' }));
    await waitFor(() => expect(play).toHaveBeenLastCalledWith(expect.not.stringContaining('// Grand Piano')));
  });
});

describe('F13: the code panel follows visual edits without typing', () => {
  it('has no text box for typing code', () => {
    const panel = screen.getByRole('complementary', { name: 'Generated Strudel code' });
    expect(within(panel).queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('highlights the code lines that belong to the selected track', async () => {
    await select('Grand Piano');
    const highlighted = [...screen.getByTestId('generated-code').querySelectorAll('.hl')].map((n) => n.textContent);
    expect(highlighted.join('')).toContain('.s("piano")');
    expect(highlighted.join('')).not.toContain('.bank(');
  });
});

describe('F22: track operations update the track list and project code', () => {
  it('deleting a track removes it from the list and the code', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Delete Grand Piano' }));
    expect(within(trackList()).getAllByRole('listitem')).toHaveLength(2);
    expect(within(trackList()).queryByText('Grand Piano')).not.toBeInTheDocument();
    expect(code()).not.toContain('piano');
  });

  it.todo('renaming a track updates its name in the list and the code comment');
  it.todo('duplicating a track adds an identical copy with a new id');
  it.todo('reordering tracks changes the order in the list and in stack(...)');
});

describe('I2: controls have descriptive tooltips', () => {
  it('Mute and Solo', () => {
    expect(screen.getByRole('button', { name: 'Mute Drums' })).toHaveAttribute('title', expect.stringMatching(/mute/i));
    expect(screen.getByRole('button', { name: 'Solo Drums' })).toHaveAttribute('title', expect.stringMatching(/solo/i));
  });

  it.todo('Play / Stop and Tempo have a title or tooltip describing what they do');
});

describe('I3: the selected track is highlighted and its editor is shown', () => {
  it('moves the highlight and editor to the clicked track', async () => {
    expect(trackHead('Drums')).toHaveAttribute('aria-current', 'true');
    await select('Synth Bass');
    expect(trackHead('Synth Bass')).toHaveAttribute('aria-current', 'true');
    expect(trackHead('Synth Bass').closest('li')).toHaveClass('selected');
    expect(trackHead('Drums')).toHaveAttribute('aria-current', 'false');
    expect(trackHead('Drums').closest('li')).not.toHaveClass('selected');
    expect(within(editor()).getByRole('heading', { name: /Synth Bass/ })).toBeInTheDocument();
  });
});
