import { httpStatus } from '@solidjs/web';

import { usePortfolioStore } from '../store/portfolio-store';

/** Any path that is not a language page. Answers with HTTP 404 (and `noindex`, see SiteLayout). */
export function NotFoundPage() {
  const store = usePortfolioStore();
  httpStatus(404);
  return (
    <section class="section not-found" aria-labelledby="not-found-title">
      <div class="container">
        <h1 id="not-found-title" class="section__title">
          {store.copy().notFound.heading}
        </h1>
        <p class="hero__subtitle">{store.copy().notFound.text}</p>
        <a class="directional-link" href={store.localePath(store.locale())} link>
          {store.copy().notFound.home}
        </a>
      </div>
    </section>
  );
}
