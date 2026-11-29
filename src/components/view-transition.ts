import { flush } from 'solid-js';

/**
 * What a view transition is for. While it runs, `<html data-transition="…">` carries it, so CSS
 * can style each kind (src/styles/motion.css): the filter morphs cards, the lightbox grows the
 * picture, the theme switch is a circular reveal, a language switch cross-fades the text.
 */
export type TransitionKind = 'filter' | 'lightbox' | 'theme' | 'language';

/** True when a view transition should run: the browser supports it and motion is welcome. */
export function canAnimateViewTransition(): boolean {
  return (
    'startViewTransition' in document &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Runs a store update inside a same-document view transition, so elements with a
 * `view-transition-name` animate from their old to their new state. Without browser support, or
 * when the visitor prefers reduced motion, the update simply happens at once.
 *
 * Call only from event handlers (it touches `document`). `flush()` applies Solid's batched
 * updates (and the effects they trigger) to the DOM inside the callback, so the browser captures
 * the new state. An update may return a promise (e.g. a router navigation it waits for); the new
 * state is captured once it settles.
 */
export function withViewTransition(kind: TransitionKind, update: () => void | Promise<void>): void {
  if (!canAnimateViewTransition()) {
    void update();
    return;
  }
  const root = document.documentElement;
  root.dataset.transition = kind;
  const transition = document.startViewTransition(async () => {
    await update();
    flush();
  });
  void transition.finished.finally(() => {
    if (root.dataset.transition === kind) delete root.dataset.transition;
  });
}

/**
 * Centres the theme switch's circular reveal on an element (the toggle): sets the circle's centre
 * and the radius that covers the whole viewport as CSS variables read by motion.css.
 */
export function revealFrom(element: Element): void {
  const rect = element.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const style = document.documentElement.style;
  style.setProperty('--reveal-x', `${x}px`);
  style.setProperty('--reveal-y', `${y}px`);
  style.setProperty('--reveal-radius', `${radius}px`);
}
