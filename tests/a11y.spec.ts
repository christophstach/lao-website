/**
 * Automated accessibility checks: axe-core (WCAG 2.2 A/AA + best practices) runs on the
 * rendered page in every theme × language, on desktop and mobile, and on each interactive
 * state (menu, artwork viewer, form errors, form success).
 *
 * Runs against `alchemy dev` (Workers runtime + local D1), so the contact form is the real
 * server function end to end.
 *
 *   npm run test:a11y
 */
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const THEMES = ['gallery', 'stage'] as const;
const LOCALES = ['en', 'es'] as const;
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

type Theme = (typeof THEMES)[number];
type Locale = (typeof LOCALES)[number];

const BASE_URL = 'http://localhost:1337';

const open = async (page: Page, theme: Theme, locale: Locale) => {
  // Preferences are cookies so the server renders them (see src/domain/preferences.ts).
  await page.context().addCookies([
    { name: 'lao_theme', value: theme, url: BASE_URL },
    { name: 'lao_locale', value: locale, url: BASE_URL },
  ]);
  // A distinct sender per page, so the contact form's per-sender rate limit never trips
  // across tests. (Cloudflare overwrites this header in production.)
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': `test-${crypto.randomUUID()}` });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  // Let fonts and lazy images settle so contrast is measured on the final rendering.
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images, (img) => {
        img.loading = 'eager';
        return img.decode().catch(() => undefined);
      }),
    ),
  );
};

/** Fail with a readable list: rule, impact, help text and the offending elements. */
const expectNoViolations = async (page: Page, include?: string) => {
  const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  const results = await (include ? builder.include(include) : builder).analyze();
  const report = results.violations.map(
    (v) =>
      `${v.id} [${v.impact}] ${v.help}\n${v.nodes
        .slice(0, 5)
        .map(
          (n) => `    ${n.target.join(' ')} — ${n.failureSummary?.split('\n').slice(1).join(' ')}`,
        )
        .join('\n')}`,
  );
  expect(report, report.join('\n\n')).toEqual([]);
};

for (const theme of THEMES) {
  for (const locale of LOCALES) {
    test.describe(`${theme} theme, ${locale}`, () => {
      test('page', async ({ page }) => {
        await open(page, theme, locale);
        await expectNoViolations(page);
      });

      test('menu open', async ({ page }) => {
        await open(page, theme, locale);
        await page.locator('.control-pill--solid').click();
        await expect(page.locator('dialog.menu-overlay')).toBeVisible();
        await expectNoViolations(page, 'dialog.menu-overlay');
      });

      test('artwork viewer open', async ({ page }) => {
        await open(page, theme, locale);
        await page.locator('.work-card__media').first().click();
        await expect(page.locator('dialog.lightbox')).toBeVisible();
        await expectNoViolations(page, 'dialog.lightbox');
      });

      test('contact form with errors', async ({ page }) => {
        await open(page, theme, locale);
        await page.locator('#contact button[type=submit]').click();
        await expect(page.locator('.field__error')).toHaveCount(3);
        await expectNoViolations(page, '#contact');
      });

      test('contact form sent', async ({ page }) => {
        await open(page, theme, locale);
        await page.fill('#inquiry-name', 'Ana López');
        await page.fill('#inquiry-email', 'ana@example.com');
        await page.fill('#inquiry-message', 'A message that is long enough to send.');
        await page.locator('#contact button[type=submit]').click();
        await expect(page.locator('.form-feedback--success')).toBeVisible();
        await expectNoViolations(page, '#contact');
      });
    });
  }
}

test('keyboard: skip link, menu focus and Escape', async ({ page }) => {
  await open(page, 'gallery', 'en');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();

  await page.locator('.control-pill--solid').click();
  const menu = page.locator('dialog.menu-overlay');
  await expect(menu).toBeVisible();
  // Focus is inside the open menu.
  expect(await menu.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});
