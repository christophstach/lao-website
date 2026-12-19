import { cleanup, render } from '@solidjs/testing-library';
import { RouterProvider } from '@tanstack/solid-router';
import axe from 'axe-core';
import { afterEach, describe, expect, it } from 'vitest';

import { createAppRouter } from '../../src/router';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

afterEach(() => {
  cleanup();
  document.documentElement.lang = '';
  delete document.documentElement.dataset.theme;
  document.documentElement.className = '';
});

const renderRoute = async (path: string) => {
  const router = createAppRouter(path);
  await router.load();
  const result = render(() => <RouterProvider router={router} />);
  return { ...result, router };
};

const expectNoAxeViolations = async (container: HTMLElement) => {
  const results = await axe.run(container, {
    runOnly: { type: 'tag', values: WCAG_TAGS },
    rules: {
      // jsdom does not compute visual layout/paint colors; visual color contrast is checked in Playwright.
      'color-contrast': { enabled: false },
      // Routes render inside a container div rather than a full Document html shell.
      'html-has-lang': { enabled: false },
      'document-title': { enabled: false },
      'page-has-heading-one': { enabled: true },
    },
  });
  const summary = results.violations.map(
    (violation) =>
      `${violation.id} [${violation.impact ?? 'unknown'}] ${violation.help} (${violation.nodes.length} nodes)`,
  );
  expect(summary, summary.join('\n')).toEqual([]);
};

describe('Route accessibility (jsdom + axe-core)', () => {
  it.each([
    { path: '/', expectedLang: 'es', headingPattern: /María.*de la O/u },
    { path: '/ca', expectedLang: 'ca', headingPattern: /María.*de la O/u },
    { path: '/en', expectedLang: 'en', headingPattern: /María.*de la O/u },
  ])('renders $path with WCAG compliance', async ({ path, expectedLang, headingPattern }) => {
    const view = await renderRoute(path);
    const heading = view.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(headingPattern);
    expect(document.documentElement).toHaveAttribute('lang', expectedLang);
    expect(view.getByRole('main')).toBeInTheDocument();
    await expectNoAxeViolations(view.container);
  });

  it('renders the 404 route cleanly with WCAG compliance', async () => {
    const view = await renderRoute('/no-such-page');
    const heading = view.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(view.getByRole('main')).toBeInTheDocument();
    await expectNoAxeViolations(view.container);
  });
});
