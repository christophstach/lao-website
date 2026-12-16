import { expect, it } from 'vitest';

import middleware from '../../src/server/middleware';

it.each(['/', '/ca', '/en', '/en/', '/sitemap.xml'])(
  'excludes only staging from indexing for %s',
  async (path) => {
    const serve = (worker: string) =>
      middleware(
        {
          request: new Request(`https://${worker}.lao.workers.dev${path}`),
          locals: {},
          response: { headers: new Headers() },
        },
        () =>
          Promise.resolve(
            new Response('<html></html>', { headers: { 'content-type': 'text/html' } }),
          ),
      );
    expect((await serve('lao-staging')).headers.get('x-robots-tag')).toBe('noindex');
    expect((await serve('lao')).headers.has('x-robots-tag')).toBe(false);
  },
);
