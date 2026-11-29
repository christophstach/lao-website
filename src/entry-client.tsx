import { DevToolbar, connectDevServer } from '@solidjs/start-devtools';
import { hydrate } from '@solidjs/web';

import App from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import Document from './Document';
import { HYDRATED_ATTRIBUTE, HYDRATION_TRIGGERS, INTERACTED_ATTRIBUTE } from './shared/hydration';

/**
 * Client entry (`start.entries`: authored, paired with entry-server.tsx). The loader in
 * Document.tsx adds this script after the page has loaded, or at the first interaction.
 *
 * Hydration waits for the visitor's first click, key press, focus or input: the server-rendered
 * page is complete without the app, and the page load stays free of long tasks. The listeners
 * capture on `window` and `hydrate()` runs in the microtask right after, before the event reaches
 * its target, so the first interaction is handled by the hydrated page itself. If the visitor
 * interacted while this script was still loading, the loader marked it on `<html>`: hydrate at
 * once (`<HydrationScript />` replays the clicks it recorded meanwhile).
 */
// Development: connect the toolbar to the dev server (server errors, open in editor), as the
// generated client entry does. `<DevToolbar>` is a plain passthrough in production builds.
if (import.meta.hot) connectDevServer(import.meta.hot);

const root = document.documentElement;

if (!root.hasAttribute(INTERACTED_ATTRIBUTE)) {
  await new Promise<void>((resolve) => {
    const start = () => {
      for (const type of HYDRATION_TRIGGERS) window.removeEventListener(type, start, true);
      resolve();
    };
    for (const type of HYDRATION_TRIGGERS) window.addEventListener(type, start, true);
  });
}

// The same tree as entry-server.tsx. This module's own URL is the client entry the server put
// into the loader, so the loader script hydrates unchanged.
hydrate(
  () => (
    <AppErrorBoundary>
      <Document clientEntry={new URL(import.meta.url).pathname}>
        <AppErrorBoundary>
          <DevToolbar>
            <App />
          </DevToolbar>
        </AppErrorBoundary>
      </Document>
    </AppErrorBoundary>
  ),
  document,
);

// The loader releases a form submitted before hydration once this is set.
root.setAttribute(HYDRATED_ATTRIBUTE, '');
