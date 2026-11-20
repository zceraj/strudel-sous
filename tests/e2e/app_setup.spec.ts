import { expect, test } from '@playwright/test';

test('app loads and shows generated Strudel code', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Strudel Sous' })).toBeVisible();
  await expect(page.getByTestId('generated-code')).toContainText('setcpm(');
});

test.fixme('pressing Play starts audio playback', async () => {
  // TODO: verify playback state once audio + timeline playhead exist.
});
