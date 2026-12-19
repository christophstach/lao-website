import 'server-only';
import type { StartMiddleware } from '@solidjs/vite-plugin';

import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_PATH,
  localeFromAcceptLanguage,
  parsePreferenceCookies,
} from '../shared/preferences';
import { robotsTxt, sitemapXml } from '../shared/seo';

/**
 * Start-mode middleware (`start.middleware` in vite.config.ts): fronts every request the
 * Worker handles — page renders and the `/_server` endpoint. Static assets are served by
 * Cloudflare without running the Worker (and receive headers via `public/_headers`).
 */

/** Headers every Worker response gets. */
const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

/**
 * Strict Content Security Policy:
 * - `default-src 'self'` locks down all unlisted resource types.
 * - Scripts only run with this request's nonce (hydration scripts, client entry, and the
 *   inline theme script in Document.tsx); `'strict-dynamic'` permits chunk loading.
 * - Inline styles are permitted for the inlined stylesheet in `<head>` and dynamic
 *   `view-transition-name` style attributes.
 */
const contentSecurityPolicy = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');

/** `/`: the main-language page, the only URL whose answer depends on the visitor. */
const ROOT_PATH = LOCALE_PATH[DEFAULT_LOCALE];

/** Cached Worker `APP_STAGE` binding when running in Cloudflare Workers; null elsewhere. */
let cachedStage: Promise<string | null> | undefined;
const workerStage = (): Promise<string | null> => {
  cachedStage ??= import('cloudflare:workers')
    .then(({ env }) => env.APP_STAGE ?? null)
    .catch(() => null);
  return cachedStage;
};

/**
 * Non-production stages (`staging`, `preview`, `dev`, localhost, and non-production
 * `*.workers.dev` hosts) are excluded from search-engine indexing via `X-Robots-Tag: noindex, nofollow`
 * and `Disallow: /` in `/robots.txt`.
 */
export const isNonProduction = (url: URL, stage?: string | null): boolean => {
  if (stage !== undefined && stage !== null && stage !== '') {
    return stage !== 'production';
  }
  const host = url.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host.startsWith('staging.') ||
    host.startsWith('lao-staging.') ||
    host.startsWith('preview.') ||
    host.startsWith('dev.')
  ) {
    return true;
  }
  if (host.endsWith('.workers.dev') && !host.startsWith('lao.')) {
    return true;
  }
  return false;
};

/**
 * Language redirects for page requests, before anything renders:
 * - `/ca/` → `/ca`, `/en/` → `/en` (one URL per language, so in-page anchors stay in the page);
 * - `/` → `/ca` or `/en` for a visitor who chose that language (cookie) or, without a choice,
 *   whose browser prefers it (`localeFromAcceptLanguage`).
 *   Crawlers and link previews send neither, so `/` stays the indexable Spanish page.
 */
const languageRedirect = (request: Request): Response | undefined => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;
  const url = new URL(request.url);
  for (const locale of LOCALES) {
    const path = LOCALE_PATH[locale];
    if (path !== ROOT_PATH && url.pathname === `${path}/`) {
      return redirect(`${path}${url.search}`, 301);
    }
  }
  if (url.pathname !== ROOT_PATH) return undefined;
  const stored = parsePreferenceCookies(request.headers.get('cookie')).locale;
  const preferred = stored ?? localeFromAcceptLanguage(request.headers.get('accept-language'));
  return preferred === DEFAULT_LOCALE
    ? undefined
    : redirect(`${LOCALE_PATH[preferred]}${url.search}`, 302);
};

const redirect = (location: string, status: 301 | 302) =>
  new Response(null, {
    status,
    // A 302 from `/` depends on the cookie and language headers; caches must not share it.
    headers: { location, vary: 'Cookie, Accept-Language' },
  });

/**
 * `/robots.txt` and `/sitemap.xml`, answered here rather than as static files so their
 * absolute URLs carry the origin of whichever stage (or local server) is asked.
 */
const crawlerFile = (request: Request, indexable: boolean): Response | undefined => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;
  const url = new URL(request.url);
  const file =
    url.pathname === '/robots.txt'
      ? { body: robotsTxt(url.origin, indexable), type: 'text/plain; charset=utf-8' }
      : url.pathname === '/sitemap.xml'
        ? { body: sitemapXml(url.origin), type: 'application/xml; charset=utf-8' }
        : undefined;
  if (file === undefined) return undefined;
  return new Response(request.method === 'HEAD' ? null : file.body, {
    headers: {
      'content-type': file.type,
      'cache-control': 'public, max-age=3600',
      ...SECURITY_HEADERS,
    },
  });
};

const middleware: StartMiddleware = async (event, next) => {
  const url = new URL(event.request.url);
  const nonProd = isNonProduction(url, await workerStage());
  const served = crawlerFile(event.request, !nonProd) ?? languageRedirect(event.request);
  if (served) {
    if (nonProd) served.headers.set('x-robots-tag', 'noindex, nofollow');
    return served;
  }

  // The render reads the nonce, so it must be on the event before next().
  const nonce = crypto.randomUUID();
  event.nonce = nonce;

  const response = await next();

  if (nonProd) response.headers.set('x-robots-tag', 'noindex, nofollow');
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  if ((response.headers.get('content-type') ?? '').startsWith('text/html')) {
    response.headers.set('content-security-policy', contentSecurityPolicy(nonce));
    // `/` is the Spanish page or a redirect depending on these (see languageRedirect).
    if (url.pathname === ROOT_PATH) {
      response.headers.append('vary', 'Cookie, Accept-Language');
    }
  }
  return response;
};

export default middleware;
