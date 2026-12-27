/**
 * Automated accessibility checks: axe-core (WCAG 2.2 A/AA + best practices) runs on the
 * rendered page in every theme × language, on desktop and mobile, and on each interactive
 * state (menu, artwork viewer, form errors, form success).
 *
 * Runs against `alchemy dev` (Workers runtime + local email simulator), so the contact form is
 * the real server function end to end; sent mail lands in `.alchemy/local/email/*.eml`.
 *
 *   npm run test:a11y
 */
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const THEMES = ['gallery', 'stage'] as const;
const LOCALES = ['es', 'ca', 'en'] as const;
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

type Theme = (typeof THEMES)[number];
type Locale = (typeof LOCALES)[number];

const BASE_URL = 'http://localhost:1337';

/** Each language has its own URL: Spanish is the main language at `/` (src/shared/preferences.ts). */
const LOCALE_PATH: Readonly<Record<Locale, string>> = { es: '/', ca: '/ca', en: '/en' };

const open = async (page: Page, theme: Theme, locale: Locale, path = LOCALE_PATH[locale]) => {
  // The theme is a cookie so the server renders it (see src/shared/preferences.ts). The
  // language cookie (an explicit choice) keeps `/` from redirecting the English-language
  // test browser to `/en`.
  await page.context().addCookies([
    { name: 'lao_theme', value: theme, url: BASE_URL },
    { name: 'lao_locale', value: locale, url: BASE_URL },
  ]);
  // A distinct sender per page, so the contact form's per-sender rate limit never trips
  // across tests. (Cloudflare overwrites this header in production.)
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': `test-${crypto.randomUUID()}` });
  await page.goto(path);
  await expect(page.locator('h1')).toBeVisible();
  // Let fonts and lazy images settle so contrast is measured on the final rendering.
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images, (img) => {
        img.loading = 'eager';
        return img.decode().catch(() => {
          // Ignore broken/aborted image decodes during test setup.
        });
      }),
    ),
  );
};

/** Fail with a readable list: rule, impact, help text and the offending elements. */
const expectNoViolations = async (page: Page, include?: string) => {
  const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  const results = await (include === undefined ? builder : builder.include(include)).analyze();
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

/** Open the page as on a slow connection: rendered, but its scripts wait until `release()`. */
const openWithHeldScripts = async (page: Page, path: string) => {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') await released;
    await route.continue();
  });
  await page.setExtraHTTPHeaders({ 'cf-connecting-ip': `test-${crypto.randomUUID()}` });
  // Module scripts hold back the `load` event, so don't wait for it.
  await page.goto(path, { waitUntil: 'commit' });
  return { release };
};

test('contact form: a message typed before the app has loaded is kept and can be sent', async ({
  page,
}) => {
  const { release } = await openWithHeldScripts(page, '/en');
  const submit = page.locator('#contact button[type=submit]');
  await page.fill('#inquiry-name', 'Ana López');
  await page.fill('#inquiry-email', 'ana@example.com');
  await page.fill('#inquiry-message', 'A message that is long enough to send.');

  // Neither the button nor Enter may send the form natively: that would reload the page.
  await expect(submit).toBeDisabled();
  await page.locator('#inquiry-email').press('Enter');

  release();
  await expect(submit).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('#inquiry-message')).toHaveValue(
    'A message that is long enough to send.',
  );
  await submit.click();
  await expect(page.locator('.form-feedback--success')).toBeVisible();
});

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

test.describe('language URLs', () => {
  test('switching language is a client-side navigation to the other URL', async ({ page }) => {
    await open(page, 'gallery', 'es');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    // Before the app has loaded, the links are ordinary ones that load the other page. The form
    // can be sent once it has (see ContactSection).
    await expect(page.locator('#contact button[type=submit]')).toBeEnabled({ timeout: 20_000 });
    // Survives only if the page is not reloaded.
    await page.evaluate(() => {
      document.documentElement.dataset.testMark = 'kept';
    });

    await page.locator('.site-header a[hreflang="ca"]').click();
    await expect(page).toHaveURL(`${BASE_URL}/ca`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ca');
    await expect(page).toHaveTitle(/dansa contemporània/u);
    await expect(page.locator('.site-header a[hreflang="ca"]')).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.locator('.site-header a[hreflang="en"]').click();
    await expect(page).toHaveURL(`${BASE_URL}/en`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(/Contemporary Dance/u);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${BASE_URL}/en`);
    await expect(page.locator('html')).toHaveAttribute('data-test-mark', 'kept');

    await page.locator('.site-header a[hreflang="es"]').click();
    await expect(page).toHaveURL(`${BASE_URL}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('every page lists all languages as hreflang alternates', async ({ page }) => {
    await open(page, 'gallery', 'es');
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((links) =>
        links.map((l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`),
      );
    expect(alternates.toSorted()).toEqual([
      `ca ${BASE_URL}/ca`,
      `en ${BASE_URL}/en`,
      `es ${BASE_URL}/`,
      `x-default ${BASE_URL}/en`,
    ]);
  });

  test('/ sends a visitor who chose English to /en', async ({ page }) => {
    await page.context().addCookies([{ name: 'lao_locale', value: 'en', url: BASE_URL }]);
    await page.goto('/');
    await expect(page).toHaveURL(`${BASE_URL}/en`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('/en/ redirects to /en', async ({ page }) => {
    await page.goto('/en/');
    await expect(page).toHaveURL(`${BASE_URL}/en`);
  });

  // Chromium derives Accept-Language from the context locale (extra headers do not override it).
  const browserLanguages = [
    { locale: 'es-ES', lands: '/' },
    { locale: 'ca-ES', lands: '/ca' },
    { locale: 'en-GB', lands: '/en' },
    { locale: 'de-DE', lands: '/en' },
  ] as const;
  for (const { locale, lands } of browserLanguages) {
    test.describe(`browser language ${locale}`, () => {
      test.use({ locale });

      test(`/ lands on ${lands}`, async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(`${BASE_URL}${lands}`);
      });
    });
  }

  for (const locale of LOCALES) {
    test(`unknown paths are a 404 page, ${locale}`, async ({ page }) => {
      await page.context().addCookies([{ name: 'lao_locale', value: locale, url: BASE_URL }]);
      const response = await page.goto('/no-such-page');
      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expectNoViolations(page);

      await page.locator('main a.directional-link').click();
      await expect(page).toHaveURL(`${BASE_URL}${LOCALE_PATH[locale]}`);
      await expect(page.locator('#movement')).toBeVisible();
    });
  }
});

test.describe('search engines', () => {
  test('robots.txt disallows crawling on dev and sitemap.xml uses the request origin', async ({
    request,
  }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(robots.headers()['x-robots-tag']).toBe('noindex, nofollow');
    expect(await robots.text()).toBe('User-agent: *\nDisallow: /\n');

    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(sitemap.headers()['content-type']).toContain('application/xml');
    expect(await sitemap.text()).toContain(`<loc>${BASE_URL}/ca</loc>`);
  });

  test('pages carry structured data and absolute preview images', async ({ page }) => {
    await open(page, 'gallery', 'en');
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.stringify(JSON.parse(json ?? 'null'))).toContain('"@type":"Person"');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `${BASE_URL}/images/og-image.jpg`,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /max-image-preview:large/u,
    );
  });
});
