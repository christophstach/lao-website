import 'server-only';
import { HYDRATION_TRIGGERS, INTERACTED_ATTRIBUTE } from '../shared/hydration';

/**
 * Loads the app's script after the page has loaded instead of with the HTML.
 *
 * The plugin puts the client entry into the `<head>` as
 * `<script type="module" nonce="…" src="…" async></script>`, so the browser fetches the bundle
 * (about 100 KB) while it is still fetching the fonts and the hero photo, and on a slow
 * connection the first paint and the photo wait behind it. Nothing needs the app before the
 * visitor interacts (hydration waits for that anyway: src/client-setup.ts), so the middleware
 * swaps the tag for a small loader (same nonce; the CSP's 'strict-dynamic' lets it add the
 * script) that adds the same module script on `load`, or at once on an earlier interaction.
 * The loader keeps listening until the first interaction (also after `load`, while the script is
 * still on its way) and marks it as `<html data-interacted>`: the app then hydrates as soon as it
 * runs, and Solid replays the clicks it recorded meanwhile. A form submitted before hydration
 * is held back and submitted again through the app (`requestSubmit`) once it has hydrated; an
 * early click on a language link simply navigates natively (a full page load of that URL).
 */
const CLIENT_ENTRY_TAG =
  /<script type="module"((?: nonce="[^"]*")?) src="([^"]+)" async><\/script>/;

const loader = (src: string) =>
  `(function(){var d=document,r=d.documentElement,t=${JSON.stringify(HYDRATION_TRIGGERS)},l=0;` +
  `function a(){if(l)return;l=1;` +
  `var s=d.createElement('script');s.type='module';s.src=${JSON.stringify(src)};d.head.appendChild(s)}` +
  `function i(){t.forEach(function(n){removeEventListener(n,i,true)});` +
  `r.setAttribute(${JSON.stringify(INTERACTED_ATTRIBUTE)},'');a()}` +
  `t.forEach(function(n){addEventListener(n,i,true)});` +
  // A form submitted before hydration: no native submit (it would put the fields in the URL);
  // submit again through the app once it has hydrated.
  `addEventListener('submit',function(e){var h=window._$HY;if(h&&h.done)return;e.preventDefault();` +
  `var f=e.target;i();(function w(){var h=window._$HY;if(h&&h.done)f.requestSubmit();else setTimeout(w,50)})()},true);` +
  `if(d.readyState==='complete')a();else addEventListener('load',a,{once:true})})();`;

/** The HTML with the client entry tag replaced by the deferred loader (unchanged without one). */
export const deferClientEntry = (html: string): string => {
  const match = CLIENT_ENTRY_TAG.exec(html);
  if (match === null) return html;
  const [tag, nonceAttribute = '', src = ''] = match;
  return html.replace(tag, `<script${nonceAttribute}>${loader(src)}</script>`);
};

/**
 * `deferClientEntry` on a streamed HTML body: holds the text back until `</head>` (the tag is
 * injected there), rewrites it, then passes the rest of the stream through as it comes.
 */
export const deferClientEntryStream = (
  body: ReadableStream<Uint8Array>,
): ReadableStream<Uint8Array> => {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let head = '';
  let headDone = false;
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        const text = decoder.decode(chunk, { stream: true });
        if (headDone) {
          controller.enqueue(encoder.encode(text));
          return;
        }
        head += text;
        if (!head.includes('</head>')) return;
        headDone = true;
        controller.enqueue(encoder.encode(deferClientEntry(head)));
      },
      flush(controller) {
        const rest = decoder.decode();
        controller.enqueue(encoder.encode(headDone ? rest : deferClientEntry(head + rest)));
      },
    }),
  );
};
