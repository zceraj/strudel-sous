import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import App from '../../src/components/App';
import { chordProjection } from '../../src/controller/chordProjection';
import { createExample, writeDraft, createInstrumentTrack, DRAFT_KEY } from '../../src/model';
import { play } from '../../src/controller/strudelEngine';
vi.mock('../../src/controller/strudelEngine', () => ({
  play: vi.fn(() => Promise.resolve()),
  stop: vi.fn(),
  preview: vi.fn(() => Promise.resolve()),
  getCycle: vi.fn(() => null),
}));
vi.mock('../../src/controller/chordProjection', () => ({
  chordProjection: vi.fn(() =>
    Promise.resolve([
      { midi: 60, step: 0, len: 16 },
      { midi: 64, step: 0, len: 16 },
      { midi: 67, step: 0, len: 16 },
    ]),
  ),
}));
beforeEach(() => {
  vi.clearAllMocks();
});
const code = () => screen.getByTestId('generated-code').textContent;
const add = async (name: string) => {
  for (const b of screen
    .getByRole('complementary', { name: 'Instruments' })
    .querySelectorAll<HTMLButtonElement>('[aria-expanded="false"]'))
    fireEvent.click(b);
  await userEvent.click(screen.getByRole('button', { name: 'Add ' + name + ' track' }));
};
const names = () => screen.queryAllByTestId('track').map((t) => t.querySelector('.track-name')?.textContent);

it('R16/R20/R21: toolbar starts with history, has one Save beside Play, and retains the onboarding guide', async () => {
  render(<App />);
  const bar = screen.getByRole('region', { name: 'Playback controls' });
  expect(within(bar).getAllByRole('button')[0]).toHaveAccessibleName('Undo');
  expect(within(bar).getAllByRole('button')[1]).toHaveAccessibleName('Redo');
  expect(screen.getAllByRole('button', { name: 'Save draft' })).toHaveLength(1);
  expect(within(bar).getByRole('button', { name: 'Save draft' })).toBeVisible();
  expect(screen.getByRole('region', { name: 'Getting started' })).toBeVisible();
  await add('Drum Kit');
  await userEvent.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(localStorage.getItem(DRAFT_KEY)).toContain('"tracks"');
  expect(screen.getByRole('status', { name: 'Draft status' })).toHaveTextContent('Draft saved');
});
it('R17: guitar leads the sound shelf, common families follow and mallets are last, with search retained', async () => {
  render(<App />);
  const groups = screen.getByRole('complementary', { name: 'Instruments' }).querySelectorAll('.pal-group');
  expect([...groups].map((e) => e.getAttribute('aria-label'))).toEqual([
    'Guitar',
    'Drums',
    'Keys',
    'Synths',
    'Strings',
    'Winds',
    'Mallets & Bells',
  ]);
  expect(screen.getByRole('button', { name: 'Add Guitar track' })).toBeVisible();
  await userEvent.type(screen.getByRole('searchbox', { name: 'Search instruments' }), 'marimba');
  expect(screen.getByRole('button', { name: 'Add Marimba track' })).toBeVisible();
});
it('R18: activity changes with the composition but seeking does not rewrite its geometry or history', async () => {
  render(<App />);
  await add('Drum Kit');
  const path = () => document.querySelector('.activity-unplayed')?.getAttribute('d');
  const before = path();
  await userEvent.click(screen.getByRole('button', { name: 'Kick step 1' }));
  expect(path()).not.toBe(before);
  const shape = path(),
    source = code();
  fireEvent.change(screen.getByRole('slider', { name: 'Playback position' }), { target: { value: '2' } });
  expect(path()).toBe(shape);
  expect(code()).toBe(source);
  expect(document.querySelector('.activity-played')).toBeInTheDocument();
});
it('R19: viewing chord rectangles retains the source and audio program without adding notes/history', async () => {
  const p = createExample();
  p.tracks = [
    {
      ...createInstrumentTrack('piano', { bars: 1, style: 'hold', chords: [{ degree: 0, start: 0, len: 8 }] }),
      id: p.tracks[0].id,
    },
  ];
  p.sections = p.sections.map((s) => ({ ...s, parts: { [p.tracks[0].id]: Array(s.bars).fill(true) } }));
  writeDraft(localStorage, p);
  render(<App />);
  const original = code(),
    draft = localStorage.getItem(DRAFT_KEY);
  await userEvent.click(screen.getByRole('button', { name: 'Notes' }));
  expect(await screen.findByRole('img', { name: 'Chord tone C4, step 1, 16 steps long' })).toBeVisible();
  expect(chordProjection).toHaveBeenCalled();
  expect(code()).toBe(original);
  expect(localStorage.getItem(DRAFT_KEY)).toBe(draft);
  expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Play' }));
  expect(vi.mocked(play).mock.calls[0][0]).toContain('chord(');
});
it('R19: independent note editing is explicit and preserves chord blocks as a silent reference', async () => {
  render(<App />);
  await add('Grand Piano');
  await userEvent.click(screen.getByRole('button', { name: /^Pop/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Notes' }));
  await screen.findByRole('img', { name: 'Chord tone C4, step 1, 16 steps long' });
  await userEvent.click(screen.getByRole('button', { name: 'Edit independent notes' }));
  await userEvent.click(screen.getByRole('button', { name: 'C4 step 1' }));
  expect(code()).toContain('note(');
  expect(code()).not.toContain('chord(');
  await userEvent.click(screen.getByRole('button', { name: 'Chords' }));
  expect(code()).toContain('chord("<C G Am F>")');
});
it('R23: keyboard move commits once, preserves participation, supports cancel and Undo/Redo', async () => {
  writeDraft(localStorage, createExample());
  render(<App />);
  const original = names(),
    handle = screen.getByRole('button', { name: 'Reorder Pocket drums' });
  handle.focus();
  await userEvent.keyboard(' {End} ');
  expect(names()).toEqual([original[1], original[2], original[0]]);
  expect(screen.getByRole('button', { name: 'Pocket drums in bar 1' })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(names()).toEqual(original);
  await userEvent.click(screen.getByRole('button', { name: 'Redo' }));
  expect(names()).toEqual([original[1], original[2], original[0]]);
  handle.focus();
  await userEvent.keyboard(' {Home}{Escape}');
  expect(names()).toEqual([original[1], original[2], original[0]]);
});
it('R22: a newly added empty instrument is highlighted in valid silent code and gains content normally', async () => {
  render(<App />);
  await add('Guitar');
  expect(code()).toContain('note("~").s("gtr")');
  expect(screen.getByTestId('generated-code').querySelector('.hl')).toHaveTextContent('Guitar');
  await userEvent.click(screen.getByRole('button', { name: 'Use C' }));
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Add C at bar 1, eighth 1' }));
  fireEvent.pointerUp(window);
  await waitFor(() => expect(code()).toContain('chord('));
});
