import { httpStatus } from '@solidjs/web';
import { Link } from '@tanstack/solid-router';

import { DEFAULT_LOCALE } from '../shared/preferences';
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
        <Link
          class="directional-link"
          to="/{-$locale}"
          params={{ locale: store.locale() === DEFAULT_LOCALE ? undefined : store.locale() }}
        >
          {store.copy().notFound.home}
        </Link>
      </div>
    </section>
  );
}
