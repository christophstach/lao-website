import { createFileRoute, notFound } from '@tanstack/solid-router';

import { PortfolioPage } from '../pages/PortfolioPage';

const NON_DEFAULT_LOCALES = new Set(['ca', 'en']);

export const Route = createFileRoute('/{-$locale}')({
  beforeLoad: ({ params }) => {
    if (params.locale !== undefined && !NON_DEFAULT_LOCALES.has(params.locale)) {
      notFound({ throw: true });
    }
  },
  component: PortfolioPage,
});
