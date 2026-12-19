import { describe, expect, it } from 'vitest';

import middleware, { isNonProduction } from '../../src/server/middleware';

const callMiddleware = (url: string) =>
  middleware(
    {
      request: new Request(url),
      locals: {},
      response: { headers: new Headers() },
    },
    () =>
      Promise.resolve(new Response('<html></html>', { headers: { 'content-type': 'text/html' } })),
  );

describe('middleware indexing and security headers', () => {
  it.each(['/', '/ca', '/en', '/en/', '/sitemap.xml'])(
    'excludes staging from indexing with noindex, nofollow for %s',
    async (path) => {
      const staging = await callMiddleware(`https://lao-staging.lao.workers.dev${path}`);
      const prod = await callMiddleware(`https://lao.lao.workers.dev${path}`);
      expect(staging.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(prod.headers.has('x-robots-tag')).toBe(false);
    },
  );

  it('disallows crawling in /robots.txt on non-production hosts and allows on production', async () => {
    const stagingRobots = await callMiddleware('https://lao-staging.lao.workers.dev/robots.txt');
    expect(stagingRobots.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(await stagingRobots.text()).toBe('User-agent: *\nDisallow: /\n');

    const prodRobots = await callMiddleware('https://lao.lao.workers.dev/robots.txt');
    expect(prodRobots.headers.has('x-robots-tag')).toBe(false);
    expect(await prodRobots.text()).toContain('Sitemap: https://lao.lao.workers.dev/sitemap.xml');
  });

  it('sets strict CSP with default-src self and a per-request script nonce on HTML responses', async () => {
    const response = await callMiddleware('https://lao.lao.workers.dev/en');
    const csp = response.headers.get('content-security-policy');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toMatch(/script-src 'nonce-[0-9a-f-]+' 'strict-dynamic'/u);
  });

  it('identifies non-production stages and hosts', () => {
    expect(isNonProduction(new URL('https://example.com/'), 'production')).toBe(false);
    expect(isNonProduction(new URL('https://example.com/'), 'staging')).toBe(true);
    expect(isNonProduction(new URL('https://example.com/'), 'dev')).toBe(true);
    expect(isNonProduction(new URL('http://localhost:1337/'))).toBe(true);
    expect(isNonProduction(new URL('https://preview.example.com/'))).toBe(true);
    expect(isNonProduction(new URL('https://other.workers.dev/'))).toBe(true);
  });
});
