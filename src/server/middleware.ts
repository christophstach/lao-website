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
import { deferClientEntryStream } from './defer-client-entry';

/**
 * Start-mode middleware (`start.middleware` in vite.config.ts): fronts every request the
 * Worker handles — page renders and the `/_server` endpoint. Static assets are served by
 * Cloudflare without running the Worker, so these headers only reach those two.
 */

/** Headers every Worker response gets. */
const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

/**
 * Scripts only run with this request's nonce (the runtime's hydration scripts, the client
 * entry and the inline theme script in Document.tsx carry it); `'strict-dynamic'` lets
 * those load the app's chunks. Styles and fonts are left open (Google Fonts, Vite's dev styles).
 */
const contentSecurityPolicy = (nonce: string) =>
  [
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');

/** `/`: the main-language page, the only URL whose answer depends on the visitor. */
const ROOT_PATH = LOCALE_PATH[DEFAULT_LOCALE];

/**
 * Language redirects for page requests, before anything renders:
 * - `/en/` → `/en` (one URL per language, so in-page `/en#id` anchors stay in the page);
 * - `/` → `/en` for a visitor who chose English (cookie) or, without a choice, whose browser
 *   prefers English or a language the site doesn't have (`localeFromAcceptLanguage`).
 *   Crawlers and link previews send neither, so `/` stays the indexable Spanish page.
 *   `/en` is always English, whatever the cookie says.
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
const crawlerFile = (request: Request): Response | undefined => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;
  const url = new URL(request.url);
  const file =
    url.pathname === '/robots.txt'
      ? { body: robotsTxt(url.origin), type: 'text/plain; charset=utf-8' }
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
  const served = crawlerFile(event.request) ?? languageRedirect(event.request);
  if (served) return served;

  // The render reads the nonce, so it must be on the event before next().
  const nonce = crypto.randomUUID();
  event.nonce = nonce;

  const rendered = await next();
  // Production pages load the app after the page (defer-client-entry.ts); dev keeps Vite's tags.
  const response =
    import.meta.env.PROD &&
    rendered.body !== null &&
    rendered.headers.get('content-type')?.startsWith('text/html') === true
      ? new Response(deferClientEntryStream(rendered.body), rendered)
      : rendered;

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  if (response.headers.get('content-type')?.startsWith('text/html')) {
    response.headers.set('content-security-policy', contentSecurityPolicy(nonce));
    // `/` is the Spanish page or a redirect depending on these (see languageRedirect).
    if (new URL(event.request.url).pathname === ROOT_PATH) {
      response.headers.append('vary', 'Cookie, Accept-Language');
    }
  }
  return response;
};

export default middleware;
