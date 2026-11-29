/**
 * `@solidjs/router` with `explicitLinks: true` only handles anchors that carry a `link`
 * attribute, but does not declare it on anchors (it declares `noscroll`, `replace`, …).
 */
import type { JSX as WebJSX } from '@solidjs/web';

/** Value of the `link` attribute: present (router link) or absent. */
export type RouterLinkAttribute = WebJSX.BooleanAttribute | WebJSX.RemoveAttribute;

declare module '@solidjs/web/jsx-runtime' {
  namespace JSX {
    interface AnchorHTMLAttributes<T> {
      /** Marks a router link (client-side navigation) under `explicitLinks`. */
      link?: RouterLinkAttribute;
    }
  }
}
