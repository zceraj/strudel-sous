/** Account registration and sign-in (F1, F2, F3, F5). Pages not built yet: remove `.fixme` once they exist. */
import { expect, test } from '@playwright/test';
import { ROUTES, createProject, newUser, register, saveProject, signIn, signOut } from './helpers';

test.describe.fixme('F1: registering a new user', () => {
  test('creates the account and opens the home page', async ({ page }) => {
    const user = newUser();
    await register(page, user);
    await expect(page).toHaveURL(ROUTES.home);
    await expect(page.getByRole('heading', { name: /home|welcome/i })).toBeVisible();
    await expect(page.getByText(user.username)).toBeVisible();
  });
});

test.describe.fixme('F2: invalid registration is blocked with a matching error', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.register);
  });

  test('missing fields', async ({ page }) => {
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(ROUTES.register);
    for (const field of ['Username', 'Email']) {
      await expect(page.getByLabel(field)).toHaveAttribute('aria-invalid', 'true');
    }
    await expect(page.getByText(/username is required/i)).toBeVisible();
    await expect(page.getByText(/email is required/i)).toBeVisible();
    await expect(page.getByText(/password is required/i)).toBeVisible();
  });

  test('mismatched passwords', async ({ page }) => {
    const user = newUser();
    await page.getByLabel('Username').fill(user.username);
    await page.getByLabel('Email').fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill(user.password);
    await page.getByLabel('Confirm password').fill(`${user.password}x`);
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page).toHaveURL(ROUTES.register);
    await expect(page.getByText(/passwords do not match/i)).toBeVisible();
  });

  test('invalid email', async ({ page }) => {
    const user = { ...newUser(), email: 'not-an-email' };
    await register(page, user);
    await expect(page).toHaveURL(ROUTES.register);
    await expect(page.getByText(/valid email/i)).toBeVisible();
  });

  test('email already registered', async ({ page }) => {
    const user = newUser();
    await register(page, user);
    await signOut(page);
    await register(page, user);
    await expect(page).toHaveURL(ROUTES.register);
    await expect(page.getByRole('alert')).toContainText(/already/i);
  });

  test('wrong password on sign-in', async ({ page }) => {
    const user = newUser();
    await register(page, user);
    await signOut(page);
    await signIn(page, { ...user, password: 'wrong-password' });
    await expect(page).toHaveURL(ROUTES.login);
    await expect(page.getByRole('alert')).toContainText(/incorrect|invalid/i);
  });
});

test.describe.fixme('F3: signing in shows the user’s projects', () => {
  test('lists projects saved before signing out', async ({ page }) => {
    const user = newUser();
    await register(page, user);
    await createProject(page, 'Sign-in test beat');
    await saveProject(page);
    await signOut(page);

    await signIn(page, user);
    await expect(page).toHaveURL(ROUTES.home);
    await expect(page.getByRole('list', { name: /projects/i }).getByText('Sign-in test beat')).toBeVisible();
  });
});

test.describe.fixme('F5: first-time tutorial', () => {
  test('appears for a new account and can be skipped', async ({ page }) => {
    await register(page, newUser());
    await page.getByRole('button', { name: 'Create Project' }).click();
    const tutorial = page.getByRole('dialog', { name: /tutorial/i });
    await expect(tutorial).toBeVisible();
    await tutorial.getByRole('button', { name: 'Skip' }).click();
    await expect(tutorial).toBeHidden();
  });

  test('can be completed step by step', async ({ page }) => {
    await register(page, newUser());
    await page.getByRole('button', { name: 'Create Project' }).click();
    const tutorial = page.getByRole('dialog', { name: /tutorial/i });
    while (await tutorial.getByRole('button', { name: 'Next' }).isVisible()) {
      await tutorial.getByRole('button', { name: 'Next' }).click();
    }
    await tutorial.getByRole('button', { name: 'Finish' }).click();
    await expect(tutorial).toBeHidden();
  });

  test('does not appear again once dismissed', async ({ page }) => {
    const user = newUser();
    await register(page, user);
    await page.getByRole('button', { name: 'Create Project' }).click();
    await page
      .getByRole('dialog', { name: /tutorial/i })
      .getByRole('button', { name: 'Skip' })
      .click();
    await signOut(page);
    await signIn(page, user);
    await page.getByRole('button', { name: 'Create Project' }).click();
    await expect(page.getByRole('dialog', { name: /tutorial/i })).toHaveCount(0);
  });
});
