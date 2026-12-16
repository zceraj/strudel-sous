import { expect, test } from './fixture';
import { type Page } from '@playwright/test';
import { addTrack, editor, loadExample, stubAudio } from './helpers';
import { writeFile } from 'node:fs/promises';
const names = (page: Page) => page.getByTestId('track').locator('.track-name').allTextContents();
const chordCells = (page: Page) => page.locator('[data-chord-midi]');

for (const colorScheme of ['dark', 'light'] as const)
  test('R16/R17/R18/R20: toolbar hierarchy, shelf and activity in ' + colorScheme, async ({ page }) => {
    await stubAudio(page);
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    const undo = (await page.getByRole('button', { name: 'Undo', exact: true }).boundingBox())!;
    const save = (await page.getByRole('button', { name: 'Save draft', exact: true }).boundingBox())!;
    const play = (await page.getByRole('button', { name: 'Play', exact: true }).boundingBox())!;
    expect(undo.x).toBeLessThan(80);
    expect(save.x).toBeGreaterThan(900);
    expect(play.x).toBeGreaterThan(save.x);
    await expect(page.getByRole('button', { name: 'Save draft', exact: true })).toHaveCount(1);
    await expect(
      page.getByRole('region', { name: 'Playback controls' }).getByRole('button', { name: 'Save draft' }),
    ).toBeVisible();
    expect(
      await page.locator('.pal-group').evaluateAll((els) => els.map((el) => el.getAttribute('aria-label'))),
    ).toEqual(['Guitar', 'Drums', 'Keys', 'Synths', 'Strings', 'Winds', 'Mallets & Bells']);
    await expect(page.getByRole('button', { name: 'Add Guitar track', exact: true })).toBeVisible();
    await addTrack(page, 'Drum Kit');
    const wave = page.locator('.activity-unplayed'),
      before = await wave.getAttribute('d');
    await editor(page).getByRole('button', { name: 'Kick step 1', exact: true }).click();
    expect(await wave.getAttribute('d')).not.toBe(before);
    const geometry = await wave.getAttribute('d');
    await page.getByRole('slider', { name: 'Playback position' }).focus();
    await page.keyboard.press('End');
    expect(await wave.getAttribute('d')).toBe(geometry);
    await expect(page.getByRole('button', { name: 'Undo' })).toBeEnabled();
    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByRole('status', { name: 'Draft status' })).toContainText('Draft saved');
    for (const width of [900, 400]) {
      await page.setViewportSize({ width, height: 1000 });
      const wrappedPlay = (await page.getByRole('button', { name: 'Play', exact: true }).boundingBox())!;
      const wrappedSave = (await page.getByRole('button', { name: 'Save draft', exact: true }).boundingBox())!;
      expect(wrappedPlay.x + wrappedPlay.width).toBeGreaterThan(width - 25);
      expect(wrappedSave.y).toBe(wrappedPlay.y);
      expect(wrappedSave.x).toBeLessThan(wrappedPlay.x);
      const tempo = (await page.getByRole('slider', { name: 'Tempo', exact: true }).boundingBox())!;
      expect(tempo.width).toBeGreaterThan(tempo.height);
    }
  });

test('R23: pointer reorder uses insertion feedback, preserves participation/history and keeps the playback phase', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await stubAudio(page);
  await page.goto('/');
  await loadExample(page);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const before = await names(page),
    grip = page.getByRole('button', { name: 'Reorder Warm bass' });
  await grip.scrollIntoViewIfNeeded();
  const source = (await grip.boundingBox())!,
    target = (await page.getByTestId('track').first().boundingBox())!;
  const stopped = await page.evaluate(() => (window as unknown as { __stopped: number }).__stopped);
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + 20, target.y + 5, { steps: 12 });
  await expect(page.locator('.insert-before').first()).toBeVisible();
  await page.mouse.up();
  expect(await names(page)).toEqual([before[1], before[0], before[2]]);
  await expect(page.getByRole('button', { name: 'Warm bass in bar 1', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __starts: (number | null)[] }).__starts.length))
    .toBeGreaterThan(1);
  expect(await page.evaluate(() => (window as unknown as { __starts: (number | null)[] }).__starts.at(-1))).toBeNull();
  expect(await page.evaluate(() => (window as unknown as { __stopped: number }).__stopped)).toBe(stopped);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  expect(await names(page)).toEqual(before);
  await page.getByRole('button', { name: 'Redo', exact: true }).click();
  expect(await names(page)).toEqual([before[1], before[0], before[2]]);
  await grip.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.keyboard.press('Space');
  expect(await names(page)).toEqual([before[0], before[2], before[1]]);
  await expect(grip).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Home');
  await page.keyboard.press('Escape');
  expect(await names(page)).toEqual([before[0], before[2], before[1]]);
});
test('R23: keyboard lift cancels on Tab without stealing focus', async ({ page }) => {
  await stubAudio(page);
  await page.goto('/');
  await loadExample(page);
  const initial = await names(page);
  const grip = page.getByRole('button', { name: 'Reorder Pocket drums' });
  await grip.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('End');
  await page.keyboard.press('Tab');
  expect(await names(page)).toEqual(initial);
  await expect(grip).not.toBeFocused();
  await expect(page.locator('.reordering')).toHaveCount(0);
});

test('R19: actual Strudel chord preview displays every voice, duration and active source without initializing audio', async ({
  page,
}) => {
  await stubAudio(page);
  await page.goto('/');
  await addTrack(page, 'Grand Piano');
  await editor(page).getByRole('button', { name: /^Pop/ }).click();
  await editor(page).getByRole('combobox', { name: 'Play style' }).selectOption('hold');
  await page.getByRole('button', { name: 'Save draft' }).click();
  const code = await page.getByTestId('generated-code').textContent();
  await editor(page).getByRole('button', { name: 'Notes', exact: true }).click();
  await expect(chordCells(page).first()).toBeVisible();
  const cells = await chordCells(page).evaluateAll((els) =>
    els.map((e) => ({
      midi: Number((e as HTMLElement).dataset.chordMidi),
      step: Number((e as HTMLElement).dataset.chordStep),
      len: Number((e as HTMLElement).dataset.chordLength),
    })),
  );
  expect([...new Set(cells.map((c) => c.midi % 12))].sort((a, b) => a - b)).toEqual([0, 4, 7]);
  expect(cells.every((c) => c.step === 0 && c.len === 16)).toBe(true);
  expect(await page.getByTestId('generated-code').textContent()).toBe(code);
  await expect(page.getByRole('button', { name: 'Chord preview', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await editor(page).getByRole('combobox', { name: 'Range' }).selectOption('6');
  await expect
    .poll(async () => Number(await chordCells(page).first().getAttribute('data-chord-midi')))
    .toBe(cells[0].midi + 12);
  await page.getByRole('button', { name: 'Edit independent notes', exact: true }).click();
  await editor(page).getByRole('button', { name: 'C4 step 1', exact: true }).click();
  await expect(page.getByTestId('generated-code')).toContainText('note(');
  await expect(page.getByTestId('generated-code')).not.toContainText('chord(');
  await expect(page.locator('.chord-reference').first()).toBeVisible();
  await editor(page).getByRole('button', { name: 'Chords', exact: true }).click();
  await expect(page.getByTestId('generated-code')).toContainText('chord("<C G Am F>")');
});

async function realAudioProbe(page: Page) {
  await page.route(/raw\.githubusercontent\.com|strudel\.cc|codeberg\.org/, (r) =>
    r.fulfill({ contentType: 'application/json', body: '{}' }),
  );
  await page.addInitScript(() => {
    const log = { contexts: 0, voices: [] as { midi: number; time: number }[] };
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(options?: AudioContextOptions) {
        super(options);
        log.contexts++;
      }
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when = 0) {
      log.voices.push({ midi: Math.round(69 + 12 * Math.log2(this.frequency.value / 440)), time: when });
      return start.call(this, when);
    };
    (window as unknown as { __v4Audio: typeof log }).__v4Audio = log;
  });
}
const audio = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __v4Audio: { contexts: number; voices: { midi: number; time: number }[] } }).__v4Audio,
  );
test('R19: real audio voices match the preview exactly and opening Notes creates no extra context or duplicate voices', async ({
  page,
}) => {
  await realAudioProbe(page);
  await page.goto('/');
  await addTrack(page, 'Pure Tone');
  await editor(page).getByRole('button', { name: 'Chords', exact: true }).click();
  await editor(page).getByRole('button', { name: /^Pop/ }).click();
  await editor(page).getByRole('combobox', { name: 'Play style' }).selectOption('hold');
  await editor(page).getByRole('button', { name: 'Notes', exact: true }).click();
  await expect(chordCells(page).first()).toBeVisible();
  expect((await audio(page)).contexts).toBe(0);
  const expected = await chordCells(page).evaluateAll((els) =>
    els.map((el) => Number((el as HTMLElement).dataset.chordMidi)).sort((a, b) => a - b),
  );
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(async () => (await audio(page)).voices.length).toBe(expected.length);
  const result = await audio(page);
  expect(result.contexts).toBe(1);
  expect(result.voices.map((n) => n.midi).sort((a, b) => a - b)).toEqual(expected);
  expect(Math.max(...result.voices.map((n) => n.time)) - Math.min(...result.voices.map((n) => n.time))).toBeLessThan(
    0.002,
  );
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await writeFile(
    test.info().outputPath('v4-chord-audio.json'),
    JSON.stringify(
      {
        expected,
        result,
        claim: 'real scheduled oscillator voices compared to read-only rectangles; no listening claim',
      },
      null,
      2,
    ),
  );
});
test('R22: real engine plays empty mixed instruments without oscillator events or evaluation errors', async ({
  page,
}) => {
  await realAudioProbe(page);
  await page.goto('/');
  for (const name of ['Drum Kit', 'Grand Piano', 'Guitar', 'Pure Tone']) await addTrack(page, name);
  await expect(page.getByTestId('generated-code')).toContainText('s("~")');
  await expect(page.getByTestId('generated-code')).toContainText('note("~").s("piano")');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('song-playhead')).toBeVisible();
  await page.waitForTimeout(350);
  expect((await audio(page)).voices).toEqual([]);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
});
test('R24: the entire full-height code strip activates at its lower edge and follows viewport resizing', async ({
  page,
}) => {
  await stubAudio(page);
  await page.setViewportSize({ width: 900, height: 1000 });
  await page.goto('/');
  const strip = page.getByRole('button', { name: 'Show code', exact: true });
  let box = (await strip.boundingBox())!;
  const header = (await page.locator('.studio-chrome').boundingBox())!;
  expect(box.height).toBeGreaterThan(1000 - header.height - 70);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 15);
  await expect(page.getByRole('button', { name: 'Hide code' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(strip).toBeFocused();
  await page.setViewportSize({ width: 900, height: 720 });
  box = (await strip.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(705);
  await page.setViewportSize({ width: 400, height: 900 });
  await expect(strip).toBeVisible();
  expect((await strip.boundingBox())!.height).toBeLessThan(100);
});
