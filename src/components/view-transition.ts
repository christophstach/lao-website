import { flush } from 'solid-js';

/**
 * Runs a store update inside a same-document view transition, so elements with a
 * `view-transition-name` animate from their old to their new place. Without browser support, or
 * when the visitor prefers reduced motion, the update simply happens at once.
 *
 * Call only from event handlers (it touches `document`). `flush()` applies Solid's batched
 * updates to the DOM inside the callback, so the browser captures the new state.
 */
export function withViewTransition(update: () => void): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('startViewTransition' in document)) {
    update();
    return;
  }
  document.startViewTransition(() => {
    update();
    flush();
  });
}
