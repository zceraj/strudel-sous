/**
 * Project lifecycle: create, save, leave, reopen, delete, export (F4, F14–F17, F21, D2, D7, I6, I7).
 * Pages not built yet: remove `.fixme` once they exist.
 */
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { ROUTES, createProject, generatedCode, registerAndSkipTutorial, saveProject } from './helpers';

/** Make a small, recognisable pattern so a reopened project can be compared with the original. */
async function makePattern(page: Page) {
  await page.getByRole('button', { name: 'Kick step 1', exact: true }).click();
  await page.getByRole('button', { name: 'Kick step 9', exact: true }).click();
  await page.getByRole('slider', { name: 'Tempo' }).fill('95');
  await page.getByRole('slider', { name: 'Drums volume' }).fill('0.7');
}

async function snapshot(page: Page) {
  return {
    code: await generatedCode(page).textContent(),
    tracks: await page.getByRole('list', { name: 'Tracks' }).getByRole('listitem').allTextContents(),
    pressed: await page.locator('[aria-pressed="true"]').evaluateAll((els) => els.map((e) => e.ariaLabel)),
  };
}

test.describe.fixme('project lifecycle', () => {
  test.beforeEach(async ({ page }) => {
    await registerAndSkipTutorial(page);
  });

  test('F4: Create Project opens an empty workspace with default controls', async ({ page }) => {
    await createProject(page, 'Empty project');
    await expect(page.getByRole('complementary', { name: 'Library' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    await expect(page.getByRole('slider', { name: 'Tempo' })).toHaveValue(/\d+/);
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0);
    await expect(generatedCode(page)).toContainText('silence');
  });

  test('F14 / I6: Save shows a confirmation and an updated timestamp', async ({ page }) => {
    await createProject(page, 'Save test');
    await makePattern(page);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toContainText(/saved/i);
    const first = await page.getByTestId('last-saved').textContent();

    await page.getByRole('button', { name: 'Kick step 5', exact: true }).click();
    await page.waitForTimeout(1100); // let the clock move past the previous second
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByTestId('last-saved')).not.toHaveText(first ?? '');
  });

  test('I6: a failed save shows a descriptive error (C5: saved copy kept)', async ({ page }) => {
    await createProject(page, 'Failing save');
    await saveProject(page);
    await page.route('**/api/projects/**', (route) => route.abort());
    await page.getByRole('button', { name: 'Kick step 1', exact: true }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('alert')).toContainText(/could not save|failed/i);
    // The edit is still on screen.
    await expect(page.getByRole('button', { name: 'Kick step 1', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('F15: leaving with unsaved changes asks first, and Cancel stays', async ({ page }) => {
    await createProject(page, 'Unsaved');
    await makePattern(page);
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Community' }).click();
    const dialog = page.getByRole('alertdialog', { name: /unsaved changes/i });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page).not.toHaveURL(ROUTES.community);
    await expect(page.getByRole('button', { name: 'Kick step 1', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Community' }).click();
    await page
      .getByRole('alertdialog', { name: /unsaved changes/i })
      .getByRole('button', { name: /leave/i })
      .click();
    await expect(page).toHaveURL(ROUTES.community);
  });

  test('F15: closing the tab with unsaved changes triggers the browser warning', async ({ page }) => {
    await createProject(page, 'Unsaved tab');
    await makePattern(page);
    let warned = false;
    page.on('dialog', async (d) => {
      warned = d.type() === 'beforeunload';
      await d.dismiss();
    });
    await page.close({ runBeforeUnload: true });
    expect(warned).toBe(true);
  });

  test('F15: no warning after saving', async ({ page }) => {
    await createProject(page, 'Saved');
    await makePattern(page);
    await saveProject(page);
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Community' }).click();
    await expect(page).toHaveURL(ROUTES.community);
  });

  test('F16: reopening from My Projects restores tracks, patterns and settings', async ({ page }) => {
    await createProject(page, 'Reopen me');
    await makePattern(page);
    await saveProject(page);
    const before = await snapshot(page);

    await page.goto(ROUTES.projects);
    await page.getByRole('link', { name: 'Reopen me' }).click();
    expect(await snapshot(page)).toEqual(before);
    await expect(page.getByRole('slider', { name: 'Tempo' })).toHaveValue('95');
  });

  test('D2: the project survives closing and reopening the browser', async ({ page, browser }) => {
    await createProject(page, 'Persist me');
    await makePattern(page);
    await saveProject(page);
    const before = await snapshot(page);
    const storage = await page.context().storageState();
    await page.context().close();

    const context = await browser.newContext({ storageState: storage });
    const reopened = await context.newPage();
    await reopened.goto(ROUTES.projects);
    await reopened.getByRole('link', { name: 'Persist me' }).click();
    expect(await snapshot(reopened)).toEqual(before);
    await context.close();
  });

  test('F17 / D7 / I7: delete asks for confirmation; Cancel keeps it, Delete removes it', async ({ page }) => {
    await createProject(page, 'Delete me');
    await saveProject(page);
    await page.goto(ROUTES.projects);
    const row = page.getByRole('listitem').filter({ hasText: 'Delete me' });

    await row.getByRole('button', { name: /delete/i }).click();
    let dialog = page.getByRole('alertdialog', { name: /delete/i });
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Delete' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: /delete/i }).click();
    dialog = page.getByRole('alertdialog', { name: /delete/i });
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(row).toHaveCount(0);

    // D7: gone after a reload too, and the old URL does not open it.
    await page.reload();
    await expect(page.getByText('Delete me')).toHaveCount(0);
    await page.goBack();
    await expect(page.getByText(/not found|deleted/i)).toBeVisible();
  });

  test('F21: export downloads the Strudel code', async ({ page }) => {
    await createProject(page, 'Export me');
    await makePattern(page);
    const expected = (await generatedCode(page).textContent())?.trimEnd();

    await page.getByRole('button', { name: 'Export' }).click();
    const dialog = page.getByRole('dialog', { name: /export/i });
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible(); // I7
    await dialog.getByLabel(/strudel code/i).check();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('button', { name: /download/i }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/export-me.*\.(js|strudel|txt)$/i);
    expect((await readFile((await download.path())!, 'utf8')).trimEnd()).toBe(expected);
  });

  test('F21: export as project file contains the project data', async ({ page }) => {
    await createProject(page, 'Export json');
    await makePattern(page);
    await page.getByRole('button', { name: 'Export' }).click();
    const dialog = page.getByRole('dialog', { name: /export/i });
    await dialog.getByLabel(/project file/i).check();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('button', { name: /download/i }).click(),
    ]);
    const data = JSON.parse(await readFile((await download.path())!, 'utf8'));
    expect(data.name).toBe('Export json');
    expect(data.tracks.length).toBeGreaterThan(0);
    expect(data.code).toContain('setcpm(');
  });
});
