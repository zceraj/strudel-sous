import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // Unit (model) + component tests. Browser end-to-end tests live in tests/e2e and run with Playwright.
      include: ['tests/model/**/*.test.ts', 'tests/components/**/*.test.tsx'],
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./tests/setup.ts'],
    },
  }),
);
