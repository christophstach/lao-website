import cormorantLatinUrl from '@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2?url';
import jakartaLatinUrl from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import { HydrationScript, getRequestEvent, isServer } from '@solidjs/web';
import type { JSX } from '@solidjs/web';
import { For } from 'solid-js';

import { applyTheme, inlineScript } from './inline-scripts';
import { appRuntime } from './runtime/app-runtime';
import { PreferencesService } from './services/preferences';
import { DARK_THEME, DEFAULT_THEME, THEME_COOKIE } from './shared/preferences';

import globalCss from './styles/global.css?inline';

const themeScript = inlineScript(applyTheme, THEME_COOKIE, DEFAULT_THEME, DARK_THEME);

const PRELOADED_FONTS = [cormorantLatinUrl, jakartaLatinUrl];

/**
 * The CSP nonce that `src/server/middleware.ts` puts on the request event, for the inline
 * script below (the runtime's own scripts get it automatically). Server only: the browser
 * hides nonces from the DOM, and the script has run by the time the page hydrates.
 */
const scriptNonce = (): string | undefined => {
  const nonce = isServer ? getRequestEvent()?.nonce : undefined;
  const script = typeof nonce === 'string' ? nonce : nonce?.script;
  return typeof script === 'string' && script !== '' ? script : undefined;
};

interface DocumentProps {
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
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        {/* The fonts the first screen uses (src/styles/fonts.css), fetched with the page so the
            text paints in them without a later swap (which would shift the layout). */}
        <For each={PRELOADED_FONTS}>
          {(font) => <link rel="preload" href={font} as="font" type="font/woff2" crossorigin="" />}
        </For>
        {/* All styles inline (about 6 KB compressed): first paint needs no further request. */}
        <style innerHTML={globalCss} />
        {/* Before first paint: the system theme for visitors without a theme cookie. */}
        <script nonce={scriptNonce()} innerHTML={themeScript} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
