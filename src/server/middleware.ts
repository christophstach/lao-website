import 'server-only';
import type { StartMiddleware } from '@solidjs/vite-plugin';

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

const middleware: StartMiddleware = async (event, next) => {
  // The render reads the nonce, so it must be on the event before next().
  const nonce = crypto.randomUUID();
  event.nonce = nonce;

  const response = await next();

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(name, value);
  }
  if (response.headers.get('content-type')?.startsWith('text/html')) {
    response.headers.set('content-security-policy', contentSecurityPolicy(nonce));
  }
  return response;
};

export default middleware;
