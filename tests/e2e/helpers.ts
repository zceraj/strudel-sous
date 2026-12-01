/**
 * Shared E2E helpers and the UI contract for pages that are not built yet.
 *
 * Tests for unbuilt features are marked `test.fixme` (skipped, shown as "fixme" in the report).
 * They are written against the routes and accessible names below, so when a page is built, either
 * match these names or update them here in one place, then remove the `.fixme`.
 */
import { expect, type Page } from '@playwright/test';

export const ROUTES = {
  workspace: '/',
  register: '/register',
  login: '/login',
  home: '/home',
  projects: '/projects',
  community: '/community',
  settings: '/settings',
} as const;

/** Each test gets a unique account so tests can run in any order. */
export function newUser() {
  const id = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { username: `tester${id}`, email: `tester+${id}@example.com`, password: 'Correct-Horse-9' };
}

export type User = ReturnType<typeof newUser>;

export async function register(page: Page, user: User) {
  await page.goto(ROUTES.register);
  await page.getByLabel('Username').fill(user.username);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password', { exact: true }).fill(user.password);
  await page.getByLabel('Confirm password').fill(user.password);
  await page.getByRole('button', { name: 'Create account' }).click();
}

export async function signIn(page: Page, user: User) {
  await page.goto(ROUTES.login);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

export async function signOut(page: Page) {
  await page.getByRole('button', { name: /account|profile/i }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
}

/** Register a fresh user and skip the first-time tutorial so tests start in a clean state. */
export async function registerAndSkipTutorial(page: Page) {
  const user = newUser();
  await register(page, user);
  await page.getByRole('button', { name: 'Create Project' }).click();
  await page
    .getByRole('dialog', { name: /tutorial/i })
    .getByRole('button', { name: 'Skip' })
    .click();
  return user;
}

export async function createProject(page: Page, name: string) {
  await page.goto(ROUTES.home);
  await page.getByRole('button', { name: 'Create Project' }).click();
  await page.getByLabel('Project name').fill(name);
}

export async function saveProject(page: Page) {
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toContainText(/saved/i);
}

export const generatedCode = (page: Page) => page.getByTestId('generated-code');

/** The track's name button in the track list. */
export const trackHead = (page: Page, name: string) =>
  page.getByRole('list', { name: 'Tracks' }).getByRole('button', { name, exact: true });

/** Click a sidebar tile to add a track ("Drum Kit", "Grand Piano", ...). */
export const addTrack = (page: Page, name: string) =>
  page
    .getByRole('complementary', { name: 'Instruments' })
    .getByRole('button', { name: `Add ${name} track` })
    .click();

export const editor = (page: Page) => page.getByLabel('Editor');
