/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Vitest (unit + component tests). Browser end-to-end tests live in tests/e2e and run with Playwright.
  test: {
    include: ['tests/model/**/*.test.ts', 'tests/components/**/*.test.tsx'],
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});
