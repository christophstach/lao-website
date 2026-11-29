import { defineConfig, devices } from '@playwright/test';

/** `alchemy dev`: SSR + server functions in the Workers runtime, with a local email simulator. */
const PORT = 1337;

export default defineConfig({
  testDir: '.',
  // Unit tests (Vitest) live in tests/unit.
  testIgnore: 'unit/**',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Overlays and page transitions finish instantly, so axe never sees a half-faded state.
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'off',
    // Optional: point at an existing Chromium instead of `npx playwright install chromium`.
    ...(process.env.PW_CHROMIUM_PATH
      ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } }
      : {}),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    cwd: '..',
    command: 'alchemy dev --no-input',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
