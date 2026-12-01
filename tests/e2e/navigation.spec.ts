/** Navigation and accessibility (I8, I9, C1). */
import { expect, test, type Page } from '@playwright/test';
import { ROUTES, registerAndSkipTutorial } from './helpers';

test('C1: the app runs in a plain browser with no install', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(ROUTES.workspace);
  await expect(page.getByRole('heading', { name: 'Strudel Sous' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('I8: the current page is marked in the navigation (workspace)', async ({ page }) => {
  await page.goto(ROUTES.workspace);
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Workspace' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
});

test.fixme('I8: every page marks itself as current in the navigation', async ({ page }) => {
  await registerAndSkipTutorial(page);
  const nav = page.getByRole('navigation', { name: 'Main' });
  const pages: Array<[string, string]> = [
    ['Home', ROUTES.home],
    ['Workspace', ROUTES.workspace],
    ['My Projects', ROUTES.projects],
    ['Community', ROUTES.community],
    ['Settings', ROUTES.settings],
  ];
  for (const [label, url] of pages) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

/**
 * I9: text contrast. For every visible element that holds text, compare its color with the nearest
 * solid background behind it (WCAG 2.1: 4.5:1 normal text, 3:1 large text; disabled controls are exempt).
 * Only checks the default light/dark scheme the browser reports; images/gradients behind text are not handled.
 * Non-text indicator contrast (3:1) still needs the manual check in tests/manual/MANUAL_TESTS.md.
 */
async function lowContrastText(page: Page) {
  return page.evaluate(() => {
    // Computed colors come back as "rgb(r, g, b[, a])" (0–255) or, for color-mix(), "color(srgb r g b[ / a])" (0–1).
    const rgba = (c: string) => {
      const n = (c.match(/[\d.]+/g) ?? []).map(Number);
      if (!c.startsWith('color(')) return n;
      return [...n.slice(0, 3).map((v) => v * 255), ...n.slice(3)];
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const background = (el: Element | null): number[] => {
      for (; el; el = el.parentElement) {
        const c = rgba(getComputedStyle(el).backgroundColor);
        if (c.length === 3 || c[3] === 1) return c.slice(0, 3);
      }
      return [255, 255, 255];
    };
    const failures: string[] = [];
    for (const el of document.querySelectorAll('body *')) {
      const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (!ownText || !(el as HTMLElement).checkVisibility?.()) continue;
      if (el.closest('[disabled], [aria-disabled="true"], [aria-hidden="true"]')) continue;
      const style = getComputedStyle(el);
      const fg = rgba(style.color);
      const bg = background(el);
      // Blend semi-transparent text onto its background.
      const alpha = (fg[3] ?? 1) * Number(style.opacity);
      const text = fg.slice(0, 3).map((v, i) => v * alpha + bg[i] * (1 - alpha));
      const [hi, lo] = [lum(text), lum(bg)].sort((a, b) => b - a);
      const ratio = (hi + 0.05) / (lo + 0.05);
      const size = parseFloat(style.fontSize);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) {
        failures.push(`${ratio.toFixed(2)}:1  <${el.tagName.toLowerCase()}> "${el.textContent?.trim().slice(0, 40)}"`);
      }
    }
    return [...new Set(failures)];
  });
}

for (const scheme of ['light', 'dark'] as const) {
  for (const [name, url] of [['workspace', ROUTES.workspace]]) {
    // Checks the workspace with a drum kit, a chord track and a synth in it. Run with: npx playwright test -g I9
    test(`I9: ${name} text meets WCAG AA contrast (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(url);
      await expect(page.getByRole('heading', { name: 'Strudel Sous' })).toBeVisible();
      // Fill the workspace so the track list, chord timeline, piano roll and code are all checked.
      for (const name of ['Drum Kit', 'Grand Piano', 'Synth Bass']) {
        await page.getByRole('button', { name: `Add ${name} track` }).click();
      }
      await page.getByRole('button', { name: 'Grand Piano', exact: true }).click();
      await page.getByRole('button', { name: /^Pop/ }).click();
      expect(await lowContrastText(page)).toEqual([]);
      await page.getByRole('button', { name: 'Synth Bass', exact: true }).click();
      expect(await lowContrastText(page)).toEqual([]);
    });
  }
}
