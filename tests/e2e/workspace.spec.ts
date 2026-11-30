/**
 * Workspace E2E tests. These run against the instrument prototype (prototype.html), which already
 * has percussion/melodic editors, track selection, mute/solo and the playhead.
 * Audio itself is replaced with a stub (see `stubAudio`), so these tests check what is sent to Strudel,
 * not what comes out of the speakers. Listening is covered by the manual tests (F11, F12).
 */
import { expect, test, type Page } from '@playwright/test';
import { ROUTES, editor, generatedCode, trackHead } from './helpers';

/** Replace the Strudel engine with a stub that records the code it was asked to play. */
async function stubAudio(page: Page) {
  await page.route(/\/src\/prototype\/engine\.ts/, (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `
        window.__played = [];
        window.__stopped = 0;
        export async function play(code) { window.__played.push(code); }
        export function stop() { window.__stopped++; }
      `,
    }),
  );
}

const played = (page: Page) => page.evaluate(() => (window as unknown as { __played: string[] }).__played);

test.beforeEach(async ({ page }) => {
  await stubAudio(page);
  await page.goto(ROUTES.prototype);
  await expect(trackHead(page, 'Drums')).toBeVisible();
});

test('I1: the four workspace areas are present and labelled', async ({ page }) => {
  await expect(page.getByRole('complementary', { name: 'Library' })).toBeVisible(); // instrument controls
  await expect(editor(page)).toBeVisible(); // pattern editor
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible(); // playback controls
  await expect(page.getByRole('complementary', { name: 'Generated Strudel code' })).toBeVisible(); // code panel
});

test('F8 / I11: percussion and melodic tracks show different controls', async ({ page }) => {
  // Percussion: drum grid + "Add drum", no key/scale.
  await expect(editor(page).getByRole('group', { name: 'Kick steps' })).toBeVisible();
  await expect(editor(page).getByLabel(/Add drum/)).toBeVisible();
  await expect(editor(page).getByRole('combobox', { name: /Key/ })).toHaveCount(0);

  // Melodic: piano roll + key/scale/octave, no drum controls.
  await trackHead(page, 'Grand Piano').click();
  await expect(editor(page).getByRole('combobox', { name: /Key/ })).toBeVisible();
  await expect(editor(page).getByRole('combobox', { name: /Scale/ })).toBeVisible();
  await expect(editor(page).getByRole('group', { name: 'C4 steps' })).toBeVisible();
  await expect(editor(page).getByLabel(/Add drum/)).toHaveCount(0);
  await expect(editor(page).getByRole('slider', { name: /Grit/ })).toHaveCount(0);

  // Synth: also shows synth-only controls.
  await trackHead(page, 'Synth Bass').click();
  await expect(editor(page).getByRole('slider', { name: /Grit/ })).toBeVisible();
});

test('I3: the selected track is highlighted and its editor shown', async ({ page }) => {
  for (const name of ['Grand Piano', 'Synth Bass', 'Drums']) {
    await trackHead(page, name).click();
    await expect(trackHead(page, name)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.track-item.selected')).toHaveCount(1);
    await expect(page.locator('.track-item.selected')).toContainText(name);
    await expect(editor(page).getByRole('heading', { name: new RegExp(name) })).toBeVisible();
  }
});

test('I4 / F7: toggling a cell changes its appearance and the code immediately', async ({ page }) => {
  const cell = editor(page).getByRole('button', { name: 'Kick step 2' });
  const before = await cell.evaluate((el) => getComputedStyle(el).backgroundColor);
  await cell.click();
  await expect(cell).toHaveAttribute('aria-pressed', 'true');
  await expect(cell).toHaveClass(/\bon\b/);
  expect(await cell.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  await expect(generatedCode(page)).toContainText('[bd bd ~ ~]');
  await cell.click();
  await expect(cell).toHaveAttribute('aria-pressed', 'false');
  expect(await cell.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(before);
});

test('C3 / I10: build and play a pattern using only the graphical controls', async ({ page }) => {
  // Start from scratch: delete the demo tracks.
  for (const name of ['Drums', 'Grand Piano', 'Synth Bass']) {
    await page.getByRole('button', { name: `Delete ${name}` }).click();
  }
  await expect(generatedCode(page)).toContainText('silence');

  await page.getByRole('button', { name: '+ New track' }).click();
  await page
    .getByRole('dialog', { name: 'Choose a track type' })
    .getByRole('button', { name: /Drum Kit/ })
    .click();
  const cell = (name: string) => editor(page).getByRole('button', { name, exact: true });
  for (const step of [1, 5, 9, 13]) await cell(`Kick step ${step}`).click();
  await cell('Snare step 5').click();
  await page.getByRole('slider', { name: 'Tempo' }).fill('100');

  const code = generatedCode(page);
  await expect(code).toContainText('setcpm(100/4)');
  await expect(code).toContainText('s("[bd ~ ~ ~] [bd ~ ~ ~] [bd ~ ~ ~] [bd ~ ~ ~], ~ [sd ~ ~ ~] ~ ~")');

  await page.getByRole('button', { name: 'Play' }).click();
  await expect.poll(() => played(page)).toHaveLength(1);
  expect((await played(page))[0]).toBe((await code.textContent())?.trimEnd());

  // No text box was ever needed.
  await expect(page.getByRole('textbox')).toHaveCount(0);
});

test('F11 / I5: Play starts playback with a moving playhead, Stop ends it', async ({ page }) => {
  await page.getByRole('button', { name: 'Play' }).click();
  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  // The ruler highlights too; look at the first grid cell (a button) that is marked as playing.
  const playhead = editor(page).locator('button.cell.playing').first();
  await expect(playhead).toBeVisible();
  const first = await playhead.getAttribute('aria-label');
  await expect.poll(() => playhead.getAttribute('aria-label')).not.toBe(first);

  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(editor(page).locator('.cell.playing')).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { __stopped: number }).__stopped)).toBe(1);
});

test('F12: mute and solo change what is sent to Strudel', async ({ page }) => {
  await page.getByRole('button', { name: 'Play' }).click();
  await page.getByRole('button', { name: 'Mute Drums' }).click();
  await expect.poll(async () => (await played(page)).at(-1)).not.toContain('// Drums');
  expect((await played(page)).at(-1)).toContain('// Grand Piano');

  await page.getByRole('button', { name: 'Solo Synth Bass' }).click();
  await expect.poll(async () => (await played(page)).at(-1)).not.toContain('// Grand Piano');
  expect((await played(page)).at(-1)).toContain('// Synth Bass');
});

test('I2: Mute and Solo have tooltips', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Mute Drums' })).toHaveAttribute('title', /mute/i);
  await expect(page.getByRole('button', { name: 'Solo Drums' })).toHaveAttribute('title', /solo/i);
});

test.fixme('I2: playback and recording controls have tooltips', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Play' })).toHaveAttribute('title', /.+/);
  await expect(page.getByRole('slider', { name: 'Tempo' })).toHaveAttribute('title', /.+/);
  await expect(page.getByRole('button', { name: /record/i })).toHaveAttribute('title', /.+/);
});
