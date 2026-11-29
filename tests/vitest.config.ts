import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

/** Unit tests: plain Node, no Solid plugin; the Worker bindings are replaced by test layers. */
export default defineConfig({
  resolve: {
    alias: {
      // A marker module provided by @solidjs/vite-plugin; outside it, nothing to enforce.
      'server-only': fileURLToPath(new URL('unit/server-only.ts', import.meta.url)),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
