import { fileURLToPath } from 'node:url';

import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vitest/config';

const serverOnlyStub = fileURLToPath(new URL('tests/unit/server-only.ts', import.meta.url));
const cloudflareStub = fileURLToPath(new URL('tests/unit/cloudflare-stub.ts', import.meta.url));

/**
 * Vitest 5 multi-project configuration:
 * - `unit`: pure Node unit tests (Worker bindings swapped for Effect test layers).
 * - `a11y`: jsdom + @solidjs/testing-library + axe-core automated route WCAG checks.
 */
export default defineConfig({
  test: {
    projects: [
      {
        resolve: {
          alias: {
            'server-only': serverOnlyStub,
          },
        },
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts'],
        },
      },
      {
        plugins: [solid()],
        resolve: {
          conditions: ['browser', 'development'],
          alias: {
            'server-only': serverOnlyStub,
            'cloudflare:workers': cloudflareStub,
            'cloudflare:email': cloudflareStub,
          },
        },
        test: {
          name: 'a11y',
          environment: 'jsdom',
          include: ['tests/a11y/**/*.test.tsx'],
          setupFiles: ['tests/a11y/setup.ts'],
        },
      },
    ],
  },
});
