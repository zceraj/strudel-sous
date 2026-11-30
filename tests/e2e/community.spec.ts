/**
 * Publishing, the Community page, and profiles (F18, F19, F20, D5, D6, I6, I12).
 * Pages not built yet: remove `.fixme` once they exist.
 */
import { expect, test } from '@playwright/test';
import { ROUTES, createProject, generatedCode, registerAndSkipTutorial, saveProject, signIn, signOut } from './helpers';

test.describe.fixme('publishing and community', () => {
  test('F18 / I6: publishing with title and description shows success and the song appears', async ({ page }) => {
    const user = await registerAndSkipTutorial(page);
    await createProject(page, 'Publish me');
    await page.getByRole('button', { name: 'Kick step 1', exact: true }).click();
    await saveProject(page);

    await page.getByRole('button', { name: 'Post' }).click();
    const dialog = page.getByRole('dialog', { name: /post|publish/i });
    await dialog.getByLabel('Title').fill('My first beat');
    await dialog.getByLabel('Description').fill('Four on the floor');
    await dialog.getByRole('button', { name: /post|publish/i }).click();
    await expect(page.getByRole('status')).toContainText(/published|posted/i);

    await page.goto(ROUTES.community);
    const card = page.getByRole('article').filter({ hasText: 'My first beat' });
    await expect(card).toBeVisible();
    await expect(card).toContainText(user.username);
  });

  test('F18 / I6: publishing without a title shows an error and does not publish', async ({ page }) => {
    await registerAndSkipTutorial(page);
    await createProject(page, 'No title');
    await page.getByRole('button', { name: 'Post' }).click();
    const dialog = page.getByRole('dialog', { name: /post|publish/i });
    await dialog.getByRole('button', { name: /post|publish/i }).click();
    await expect(dialog.getByText(/title is required/i)).toBeVisible();
    await page.goto(ROUTES.community);
    await expect(page.getByText('No title')).toHaveCount(0);
  });

  test('F19 / D5: a community song shows its details, music and creator profile', async ({ page }) => {
    const user = await registerAndSkipTutorial(page);
    await createProject(page, 'Details song');
    await page.getByRole('button', { name: 'Kick step 1', exact: true }).click();
    const code = (await generatedCode(page).textContent())?.trimEnd();
    await page.getByRole('button', { name: 'Post' }).click();
    const dialog = page.getByRole('dialog', { name: /post|publish/i });
    await dialog.getByLabel('Title').fill('Details song');
    await dialog.getByLabel('Description').fill('Check the details');
    await dialog.getByRole('button', { name: /post|publish/i }).click();

    await page.goto(ROUTES.community);
    await page
      .getByRole('article')
      .filter({ hasText: 'Details song' })
      .getByRole('link', { name: 'Details song' })
      .click();
    await expect(page.getByRole('heading', { name: 'Details song' })).toBeVisible();
    await expect(page.getByText('Check the details')).toBeVisible();
    expect((await generatedCode(page).textContent())?.trimEnd()).toBe(code);

    await page.getByRole('link', { name: user.username }).click();
    await expect(page.getByRole('heading', { name: user.username })).toBeVisible();
    await expect(page.getByText('Details song')).toBeVisible();
  });

  test('I12: Post and Export have distinct labels and descriptions', async ({ page }) => {
    await registerAndSkipTutorial(page);
    await createProject(page, 'Labels');
    const post = page.getByRole('button', { name: 'Post' });
    const exp = page.getByRole('button', { name: 'Export' });
    await expect(post).toHaveAccessibleDescription(/community/i);
    await expect(exp).toHaveAccessibleDescription(/download/i);
  });
});

test.describe.fixme('profile', () => {
  test('F20: profile changes are saved and shown after reopening the page', async ({ page }) => {
    await registerAndSkipTutorial(page);
    await page.goto(ROUTES.settings);
    await page.getByLabel('Display name').fill('Beat Maker');
    await page.getByLabel('Bio').fill('I make beats');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toContainText(/saved/i);

    await page.reload();
    await expect(page.getByLabel('Display name')).toHaveValue('Beat Maker');
    await expect(page.getByLabel('Bio')).toHaveValue('I make beats');
  });

  test('D6: account changes are still there after signing out and back in', async ({ page }) => {
    const user = await registerAndSkipTutorial(page);
    await page.goto(ROUTES.settings);
    await page.getByLabel('Display name').fill('Changed Name');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toContainText(/saved/i);

    await signOut(page);
    await signIn(page, user);
    await page.goto(ROUTES.settings);
    await expect(page.getByLabel('Display name')).toHaveValue('Changed Name');
  });

  test('I6: invalid profile input shows an error', async ({ page }) => {
    await registerAndSkipTutorial(page);
    await page.goto(ROUTES.settings);
    await page.getByLabel('Display name').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText(/display name is required/i)).toBeVisible();
  });
});
