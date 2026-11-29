/**
 * Hydration on first interaction (`start.clientSetup` in vite.config.ts: the generated client
 * entry awaits this module before it calls `hydrate()`).
 *
 * The server-rendered page is complete without JavaScript: text, images, the theme (inline script
 * in Document.tsx), native links and in-page anchors, CSS motion. Only interactive parts (menu,
 * filter, lightbox, theme and language switches, contact form) need the app, so hydrating, the
 * page load's one long task, waits until the visitor first clicks, presses a key or focuses
 * something, and the main thread stays free while the page loads.
 *
 * The listeners capture on `window`, so they run before any handler; hydration then runs in the
 * microtask right after, before the event reaches its target: the first click is handled by the
 * hydrated page itself (Solid's delegated handlers, the router's link handler), and focusing a
 * form field hydrates before anything is typed or submitted. Scrolling and touch don't hydrate.
 */
import { HYDRATION_TRIGGERS, INTERACTED_ATTRIBUTE } from './shared/hydration';

// The visitor may already have interacted while the app was still loading (it loads after the page:
// src/server/defer-client-entry.ts); then hydrate at once, and Solid replays the recorded clicks.
if (!document.documentElement.hasAttribute(INTERACTED_ATTRIBUTE)) {
  await new Promise<void>((resolve) => {
    const start = () => {
      for (const type of HYDRATION_TRIGGERS) window.removeEventListener(type, start, true);
      resolve();
    };
    for (const type of HYDRATION_TRIGGERS) window.addEventListener(type, start, true);
  });
}
