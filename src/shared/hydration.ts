/**
 * The interactions that start hydration (src/client-setup.ts) and, before the page has loaded,
 * the download of the app (the loader from src/server/defer-client-entry.ts). Shared, so both
 * react to the same events. Scrolling and touch are deliberately absent.
 */
export const HYDRATION_TRIGGERS: ReadonlyArray<string> = ['click', 'keydown', 'focusin', 'input'];

/** Set on `<html>` by the loader when the visitor interacted before the app was loaded. */
export const INTERACTED_ATTRIBUTE = 'data-interacted';
