import { defineConfig, devices } from '@playwright/test';

/** `alchemy dev`: SSR + server functions in the Workers runtime, with a local email simulator. */
const PORT = 1337;

const IS_CI = process.env.CI !== undefined && process.env.CI !== '';
const CHROMIUM_PATH = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  // Unit tests (Vitest) live in tests/unit.
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: IS_CI,
  reporter: IS_CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Overlays and page transitions finish instantly, so axe never sees a half-faded state.
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'off',
    // Optional: point at an existing Chromium instead of `npx playwright install chromium`.
    ...(CHROMIUM_PATH !== undefined && CHROMIUM_PATH !== ''
      ? { launchOptions: { executablePath: CHROMIUM_PATH } }
      : {}),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    cwd: '../..',
    command: 'pnpm --filter @lao/infra exec alchemy dev --no-input',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !IS_CI,
    timeout: 180_000,
  },
});
