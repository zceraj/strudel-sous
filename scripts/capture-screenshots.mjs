// Captures screenshots of the production build into docs/screenshots.
// Run `npm run build` first, then `node scripts/capture-screenshots.mjs`.
// Remote sample manifests are answered with empty JSON, so the images show layout, not sound.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.cwd(),
  dir = path.join(base, 'docs/screenshots');
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  await context.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'sous.test') return route.fulfill({ contentType: 'application/json', body: '{}' });
    const p = u.pathname === '/' ? '/index.html' : u.pathname,
      file = path.join(base, 'dist', p);
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: 'Not found' });
    return route.fulfill({
      contentType: p.endsWith('.js')
        ? 'application/javascript'
        : p.endsWith('.css')
          ? 'text/css'
          : p.endsWith('.svg')
            ? 'image/svg+xml'
            : 'text/html',
      body: fs.readFileSync(file),
    });
  });
  const page = await context.newPage();
  const shot = (name) => page.screenshot({ path: path.join(dir, name + '.png'), fullPage: true });

  await page.goto('https://sous.test/');
  await page.getByRole('button', { name: 'Dismiss guide' }).click();
  await page.getByRole('button', { name: 'Project actions' }).click();
  await page.getByRole('button', { name: /^Load example/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Load example', exact: true }).click();
  await page.getByRole('button', { name: 'Pocket drums', exact: true }).click();
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await shot('desktop-dark');

  const theme = page.getByRole('button', { name: 'Dark mode', exact: true });
  await theme.click();
  await shot('desktop-light');
  await theme.click();

  await page.getByRole('button', { name: 'Grand Piano', exact: true }).click();
  await shot('chords');
  await page.getByRole('button', { name: 'Notes', exact: true }).click();
  await page.locator('[data-chord-midi]').first().waitFor({ timeout: 15000 });
  await shot('notes');

  await page.getByRole('button', { name: 'Pocket drums', exact: true }).click();
  await page.setViewportSize({ width: 900, height: 1000 });
  await page.reload();
  await shot('medium-collapsed-code');

  await page.setViewportSize({ width: 400, height: 900 });
  await page.reload();
  await shot('phone');
  console.log('Captured screenshots in docs/screenshots with Chromium ' + browser.version());
} finally {
  await browser.close();
}
