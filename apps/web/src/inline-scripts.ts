import type { Theme } from './shared/schemas';
import { jsonForScript } from './shared/seo';

/**
 * The inline theme script of `Document.tsx`, written as a type-checked, linted TypeScript function.
 * `inlineScript` renders one as `(source)(arguments)`: its compiled source plus its arguments as
 * JSON (`<` escaped, so nothing can close the `<script>` element).
 *
 * Rule for such functions: they must be self-contained, using only their parameters and browser
 * globals (no imports, no module-level names: those don't exist where the script runs). The unit
 * test `tests/unit/inline-scripts.test.ts` runs them in an empty sandbox to enforce that.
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
): string => `(${run.toString()})(${args.map((arg) => jsonForScript(arg)).join(',')});`;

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
