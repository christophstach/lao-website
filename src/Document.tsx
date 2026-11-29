import { HydrationScript } from '@solidjs/web';
import type { JSX } from '@solidjs/web';

import { THEME_COOKIE } from './domain/preferences';
import { appRuntime } from './runtime/app-runtime';
import { PreferencesService } from './services/preferences';

/**
 * Runs before first paint: a visitor without a theme cookie gets their system's color
 * scheme immediately, so a dark-mode visitor never sees a flash of the light theme.
 */
const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/);var t=m&&m[1];if(t!=='gallery'&&t!=='stage'){t=matchMedia('(prefers-color-scheme: dark)').matches?'stage':'gallery';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

const FONTS =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap';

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
        <title>María de la O (La O) — Ballet, Contemporary Dance &amp; Visual Art</title>
        <meta
          name="description"
          content="Portfolio of María de la O (La O) — professional ballet and contemporary dancer, visual artist, and art gallery collaborator."
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="María de la O (La O)" />
        <meta
          property="og:description"
          content="Ballet & contemporary dancer, visual artist, and art gallery collaborator."
        />
        <meta property="og:image" content="/images/hero-movement.jpg" />
        <meta name="theme-color" content="#f6f3ee" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link href={FONTS} rel="stylesheet" />
        <script innerHTML={themeScript} />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
