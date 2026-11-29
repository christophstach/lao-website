import type { Theme } from './shared/schemas';
import { jsonForScript } from './shared/seo';

/**
 * The two inline scripts of `Document.tsx`, written as type-checked, linted TypeScript functions.
 * `inlineScript` renders one as `(source)(arguments)`: its compiled source plus its arguments as
 * JSON (`<` escaped, so nothing can close the `<script>` element).
 *
 * Rule for these functions: they must be self-contained, using only their parameters and browser
 * globals (no imports, no module-level names: those don't exist where the script runs). The unit
 * test `tests/unit/inline-scripts.test.ts` runs each one in an empty sandbox to enforce that.
 */

/** A value that survives `JSON.stringify` unchanged: what an inline script can receive. */
export type Json =
  | string
  | number
  | boolean
  | null
  | ReadonlyArray<Json>
  | { readonly [key: string]: Json };

export const inlineScript = <Args extends ReadonlyArray<Json>>(
  run: (...args: Args) => void,
  ...args: Args
): string => `(${run.toString()})(${args.map(jsonForScript).join(',')});`;

/**
 * Runs before first paint: a visitor without a valid theme cookie gets their system's color
 * scheme at once, so a dark-mode visitor never sees a flash of the light theme.
 */
export function applyTheme(cookieName: string, light: Theme, dark: Theme): void {
  try {
    const prefix = `${cookieName}=`;
    const stored = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith(prefix))
      ?.slice(prefix.length);
    const theme =
      stored === light || stored === dark
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? dark
          : light;
    document.documentElement.dataset['theme'] = theme;
  } catch {
    // Cookies or matchMedia unavailable: keep the server-rendered theme.
  }
}

/**
 * Loads the app after the page (see `src/shared/hydration.ts`):
 * - adds the client entry as a module script on `load`, or at the first interaction if earlier;
 * - marks the first interaction (`interactedAttribute` on `<html>`), whenever it happens;
 * - holds back a form submitted before hydration and submits it again through the app
 *   (`requestSubmit`) once `hydratedAttribute` is set; if the app never arrives, the form's own
 *   submit (`method="post"`) goes ahead after `submitWaitMs`.
 */
export function loadApp(
  src: string,
  triggers: ReadonlyArray<string>,
  interactedAttribute: string,
  hydratedAttribute: string,
  submitWaitMs: number,
): void {
  const root = document.documentElement;
  let loading = false;
  const load = () => {
    if (loading) return;
    loading = true;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = src;
    document.head.append(script);
  };
  const interact = () => {
    for (const type of triggers) window.removeEventListener(type, interact, true);
    root.setAttribute(interactedAttribute, '');
    load();
  };
  for (const type of triggers) window.addEventListener(type, interact, true);

  window.addEventListener(
    'submit',
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (root.hasAttribute(hydratedAttribute) || form.hasAttribute('data-held')) return;
      event.preventDefault();
      form.setAttribute('data-held', '');
      interact();
      const started = Date.now();
      const release = () => {
        if (root.hasAttribute(hydratedAttribute)) {
          form.removeAttribute('data-held');
          form.requestSubmit();
        } else if (Date.now() - started > submitWaitMs) {
          form.submit();
        } else {
          setTimeout(release, 50);
        }
      };
      release();
    },
    true,
  );

  if (document.readyState === 'complete') load();
  else window.addEventListener('load', load, { once: true });
}
