import { HydrationScript, getRequestEvent, isServer } from '@solidjs/web';
import type { JSX } from '@solidjs/web';
import { For } from 'solid-js';

import { appRuntime } from './runtime/app-runtime';
import { PreferencesService } from './services/preferences';
import { loaderScript } from './shared/hydration';
import { THEME_COOKIE } from './shared/preferences';

import globalCss from './styles/global.css?inline';

/**
 * Runs before first paint: a visitor without a theme cookie gets their system's color
 * scheme immediately, so a dark-mode visitor never sees a flash of the light theme.
 */
const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/);var t=m&&m[1];if(t!=='gallery'&&t!=='stage'){t=matchMedia('(prefers-color-scheme: dark)').matches?'stage':'gallery';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

const PRELOADED_FONTS = [
  '/fonts/cormorant-garamond-latin.woff2',
  '/fonts/plus-jakarta-sans-latin.woff2',
];

/**
 * The CSP nonce that `src/server/middleware.ts` puts on the request event, for the inline
 * script below (the runtime's own scripts get it automatically). Server only: the browser
 * hides nonces from the DOM, and the script has run by the time the page hydrates.
 */
const scriptNonce = () => {
  if (!isServer) return undefined;
  const nonce = getRequestEvent()?.nonce;
  if (typeof nonce === 'string') return nonce;
  return nonce?.script || undefined;
};

interface DocumentProps {
  /** URL of the app's client entry: `context.clientEntry` on the server, its own URL in the browser. */
  readonly clientEntry: string;
  readonly children?: JSX.Element;
}

export default function Document(props: DocumentProps) {
  const initial = appRuntime.runSync(PreferencesService.use((prefs) => prefs.initial));

  return (
    <html lang={initial.locale} data-theme={initial.theme}>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* Title, description, Open Graph, structured data and theme-color come from
            SiteLayout's useHead (per locale, with absolute URLs). */}
        <meta property="og:type" content="profile" />
        <meta property="profile:first_name" content="María" />
        <meta property="profile:last_name" content="de la O" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* The fonts the first screen uses (src/styles/fonts.css), fetched with the page so the
            text paints in them without a later swap (which would shift the layout). */}
        <For each={PRELOADED_FONTS}>
          {(font) => <link rel="preload" href={font} as="font" type="font/woff2" crossorigin="" />}
        </For>
        {/* All styles inline (about 6 KB compressed): first paint needs no further request. */}
        <style innerHTML={globalCss} />
        <script nonce={scriptNonce()} innerHTML={themeScript} />
        <HydrationScript />
        {/* Loads the app after the page, or at the first interaction (shared/hydration.ts). */}
        <script nonce={scriptNonce()} innerHTML={loaderScript(props.clientEntry)} />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
