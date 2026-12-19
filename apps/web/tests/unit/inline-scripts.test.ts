import { runInNewContext } from 'node:vm';

import { describe, expect, it } from 'vitest';

import { applyTheme, inlineScript } from '../../src/inline-scripts';

/*
 * Inline scripts run as rendered text in an empty sandbox that only has the browser globals they
 * may use (faked below). A reference to anything else (an import, a module-level name) is a
 * ReferenceError here, as it would be in the browser.
 */

interface Page {
  readonly cookie?: string;
  readonly prefersDark?: boolean;
}

/** The theme `applyTheme` sets on `<html>` for a visitor with these cookies and system scheme. */
const themeFor = (page: Page): string | undefined => {
  const dataset: Record<string, string> = {};
  const globals = {
    document: { cookie: page.cookie ?? '', documentElement: { dataset } },
    window: { matchMedia: () => ({ matches: page.prefersDark ?? false }) },
  };
  runInNewContext(inlineScript(applyTheme, 'lao_theme', 'gallery', 'stage'), globals);
  return dataset['theme'];
};

describe('inlineScript', () => {
  it('cannot close the <script> element, whatever the arguments', () => {
    const script = inlineScript(
      applyTheme,
      '</script><script>alert(1)</script>',
      'gallery',
      'stage',
    );
    expect(script).not.toMatch(/<\/script/iu);
  });
});

describe('applyTheme', () => {
  it('uses a valid theme cookie', () => {
    expect(themeFor({ cookie: 'a=1; lao_theme=stage', prefersDark: false })).toBe('stage');
    expect(themeFor({ cookie: 'lao_theme=gallery', prefersDark: true })).toBe('gallery');
  });

  it("follows the system's color scheme without a valid cookie", () => {
    expect(themeFor({ prefersDark: true })).toBe('stage');
    expect(themeFor({ cookie: 'lao_theme=neon', prefersDark: false })).toBe('gallery');
  });
});
