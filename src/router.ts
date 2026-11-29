import { createRouter } from '@solidjs/router';

import { NotFoundPage } from './pages/NotFoundPage';
import { PortfolioPage } from './pages/PortfolioPage';

/**
 * One route for the language pages — `/` (Spanish, the main language), `/ca` (Catalan) and
 * `/en` (English) — sharing one component,
 * so switching language keeps the page mounted (filters, form input survive). Every other
 * path is the 404 page. On the server the router reads the request URL itself.
 *
 * `explicitLinks`: only anchors with a `link` attribute (the language switch, the 404 page's
 * home link) are client-side navigations. In-page `#section` anchors stay native, so they
 * move focus as well as scroll (the skip link relies on that).
 */
export const Router = createRouter({
  routes: [
    { path: '/:locale?', matchFilters: { locale: ['ca', 'en'] }, component: PortfolioPage },
    { path: '*404', component: NotFoundPage },
  ],
  explicitLinks: true,
});
