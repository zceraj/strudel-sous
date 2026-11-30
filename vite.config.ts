/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // CI sets BASE_PATH (e.g. /gui-project-group4/) for GitHub Pages; local dev and tests use '/'.
  base: process.env.BASE_PATH ?? '/',
  // Two pages: the app (index.html) and the instrument prototype (prototype.html).
  build: {
    rollupOptions: {
      input: { main: 'index.html', prototype: 'prototype.html' },
    },
  },
  // Vitest (unit + component tests). Browser end-to-end tests live in tests/e2e and run with Playwright.
  test: {
    include: ['tests/{model,components,prototype,integration}/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
