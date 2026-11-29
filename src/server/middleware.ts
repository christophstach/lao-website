import 'server-only';
import type { StartMiddleware } from '@solidjs/vite-plugin';

import {
  LOCALE_PATH,
  localeFromAcceptLanguage,
  parsePreferenceCookies,
} from '../domain/preferences';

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

/**
 * Language redirects for page requests, before anything renders:
 * - `/es/` → `/es` (one URL per language, so in-page `/es#id` anchors stay in the page);
 * - `/` → `/es` for a visitor who chose Spanish (cookie) or, without a choice, whose browser
 *   prefers it. Crawlers send neither, so `/` stays the indexable English page. Only `/`
 *   varies by visitor; `/es` is always Spanish, whatever the cookie says.
 */
const languageRedirect = (request: Request): Response | undefined => {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined;
  const url = new URL(request.url);
  if (url.pathname === `${LOCALE_PATH.es}/`) {
    return redirect(`${LOCALE_PATH.es}${url.search}`, 301);
  }
  if (url.pathname !== LOCALE_PATH.en) return undefined;
  const stored = parsePreferenceCookies(request.headers.get('cookie')).locale;
  const preferred = stored ?? localeFromAcceptLanguage(request.headers.get('accept-language'));
  return preferred === 'es' ? redirect(`${LOCALE_PATH.es}${url.search}`, 302) : undefined;
};

const redirect = (location: string, status: 301 | 302) =>
  new Response(null, {
    status,
    // A 302 from `/` depends on the cookie and language headers; caches must not share it.
    headers: { location, vary: 'Cookie, Accept-Language' },
  });

const middleware: StartMiddleware = async (event, next) => {
  const redirected = languageRedirect(event.request);
  if (redirected) return redirected;

  // The render reads the nonce, so it must be on the event before next().
  const nonce = crypto.randomUUID();
  event.nonce = nonce;

  const response = await next();

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  if (response.headers.get('content-type')?.startsWith('text/html')) {
    response.headers.set('content-security-policy', contentSecurityPolicy(nonce));
    // `/` is English or a redirect depending on these (see languageRedirect).
    if (new URL(event.request.url).pathname === LOCALE_PATH.en) {
      response.headers.append('vary', 'Cookie, Accept-Language');
    }
  }
  return response;
};

export default middleware;
