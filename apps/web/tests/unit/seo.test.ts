import { describe, expect, it } from 'vitest';

import { PORTFOLIO_WORKS } from '../../src/content/works';
import { jsonForScript, robotsTxt, sitemapXml, structuredData } from '../../src/shared/seo';

const origin = 'https://lao.example.dev';

describe('robots.txt', () => {
  it('allows crawling and points to the sitemap on the same origin in production', () => {
    const robots = robotsTxt(origin);
    expect(robots).toContain('User-agent: *\nAllow: /\nDisallow: /_server');
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  it('disallows all crawling on non-production stages', () => {
    expect(robotsTxt(origin, false)).toBe('User-agent: *\nDisallow: /\n');
  });
});

describe('sitemap.xml', () => {
  const xml = sitemapXml(origin);

  it('lists every language page', () => {
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((m) => m[1]);
    expect(locs).toEqual([`${origin}/`, `${origin}/ca`, `${origin}/en`]);
  });

  it('gives each page all languages and x-default as alternates', () => {
    for (const hreflang of ['es', 'ca', 'en', 'x-default']) {
      expect(xml.split(`hreflang="${hreflang}"`)).toHaveLength(4);
    }
    expect(xml).toContain(`hreflang="x-default" href="${origin}/en"`);
  });
});

describe('structured data', () => {
  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;
  const graph = (locale: 'es' | 'ca' | 'en'): ReadonlyArray<Record<string, unknown>> => {
    const data = structuredData(origin, locale);
    const nodes = isRecord(data) ? data['@graph'] : undefined;
    return Array.isArray(nodes) ? nodes.filter((node) => isRecord(node)) : [];
  };

  it('describes the page, the person and every work in the page language', () => {
    const nodes = graph('ca');
    const types = nodes.map((node) => node['@type']);
    expect(types).toEqual(
      expect.arrayContaining(['WebSite', 'ProfilePage', 'Person', 'VisualArtwork']),
    );
    expect(nodes).toHaveLength(3 + PORTFOLIO_WORKS.length);
    const page = nodes.find((node) => node['@type'] === 'ProfilePage');
    expect(page?.['url']).toBe(`${origin}/ca`);
    expect(page?.['inLanguage']).toBe('ca');
    const person = nodes.find((node) => node['@type'] === 'Person');
    expect(person?.['alternateName']).toBe('La O');
    expect(person?.['sameAs']).toEqual(['https://www.instagram.com/mariadelao.dc/']);
  });

  it('uses one person id across languages', () => {
    const personId = (locale: 'es' | 'en') =>
      graph(locale).find((node) => node['@type'] === 'Person')?.['@id'];
    expect(personId('es')).toBe(`${origin}/#person`);
    expect(personId('en')).toBe(personId('es'));
  });

  it('cannot close its script element', () => {
    expect(jsonForScript({ text: '</script><script>alert(1)</script>' })).not.toContain('<');
  });
});
