/**
 * When the app loads and hydrates (all through our own entries, `src/entry-server.tsx` and
 * `src/entry-client.tsx`, and documented plugin/Solid APIs).
 *
 * The server-rendered page is complete without JavaScript, so the app's script loads only after
 * the page (`load`), or at once if the visitor interacts earlier, and hydration waits for the
 * first interaction. `Document.tsx` writes the loader (`loadApp` in `src/inline-scripts.ts`) as
 * an inline script with the client entry URL the plugin hands the server entry
 * (`context.clientEntry`) and the values below.
 */

/** The interactions that start loading (before `load`) and hydrating the app. No scroll/touch. */
export const HYDRATION_TRIGGERS: ReadonlyArray<string> = ['click', 'keydown', 'focusin', 'input'];

/** Set on `<html>` by the loader at the first interaction, so the app hydrates on arrival. */
export const INTERACTED_ATTRIBUTE = 'data-interacted';

/** Set on `<html>` by the client entry once `hydrate()` has run. */
export const HYDRATED_ATTRIBUTE = 'data-hydrated';

/** How long a form submitted before hydration waits for the app before it is sent natively. */
export const SUBMIT_WAIT_MS = 8000;
