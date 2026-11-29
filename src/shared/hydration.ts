/**
 * When the app loads and hydrates (all through our own entries, `src/entry-server.tsx` and
 * `src/entry-client.tsx`, and documented plugin/Solid APIs).
 *
 * The server-rendered page is complete without JavaScript, so the app's script loads only after
 * the page (`load`), or at once if the visitor interacts earlier, and hydration waits for the
 * first interaction. `Document.tsx` writes the loader below as an inline script; it takes the
 * client entry URL the plugin hands the server entry (`context.clientEntry`).
 */

/** The interactions that start loading (before `load`) and hydrating the app. No scroll/touch. */
export const HYDRATION_TRIGGERS: ReadonlyArray<string> = ['click', 'keydown', 'focusin', 'input'];

/** Set on `<html>` by the loader at the first interaction, so the app hydrates on arrival. */
export const INTERACTED_ATTRIBUTE = 'data-interacted';

/** Set on `<html>` by the client entry once `hydrate()` has run. */
export const HYDRATED_ATTRIBUTE = 'data-hydrated';

/** How long a form submitted before hydration waits for the app before it is sent natively. */
const SUBMIT_WAIT_MS = 8000;

/**
 * The inline loader:
 * - adds the client entry as a module script on `load`, or at the first interaction if earlier;
 * - marks the first interaction (`INTERACTED_ATTRIBUTE`), whenever it happens;
 * - holds back a form submitted before hydration and submits it again through the app
 *   (`requestSubmit`) once `HYDRATED_ATTRIBUTE` is set; if the app never arrives, the form's own
 *   `method="post"` submit goes ahead after `SUBMIT_WAIT_MS`.
 */
export const loaderScript = (clientEntry: string): string => {
  const triggers = JSON.stringify(HYDRATION_TRIGGERS);
  const src = JSON.stringify(clientEntry);
  const interacted = JSON.stringify(INTERACTED_ATTRIBUTE);
  const hydrated = JSON.stringify(HYDRATED_ATTRIBUTE);
  return (
    `(function(){var d=document,r=d.documentElement,t=${triggers},l=0;` +
    `function a(){if(l)return;l=1;var s=d.createElement('script');s.type='module';s.src=${src};d.head.appendChild(s)}` +
    `function i(){t.forEach(function(n){removeEventListener(n,i,true)});r.setAttribute(${interacted},'');a()}` +
    `t.forEach(function(n){addEventListener(n,i,true)});` +
    `addEventListener('submit',function(e){var f=e.target;if(r.hasAttribute(${hydrated})||f.hasAttribute('data-held'))return;` +
    `e.preventDefault();f.setAttribute('data-held','');i();var w=Date.now();` +
    `(function c(){if(r.hasAttribute(${hydrated})){f.removeAttribute('data-held');f.requestSubmit()}` +
    `else if(Date.now()-w>${SUBMIT_WAIT_MS}){f.submit()}else setTimeout(c,50)})()},true);` +
    `if(d.readyState==='complete')a();else addEventListener('load',a,{once:true})})();`
  );
};
