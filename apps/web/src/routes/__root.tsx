import { Outlet, createRootRoute } from '@tanstack/solid-router';

import { SiteLayout } from '../components/SiteLayout';
import { NotFoundPage } from '../pages/NotFoundPage';

export const Route = createRootRoute({
  shellComponent: SiteLayout,
  component: Outlet,
  notFoundComponent: NotFoundPage,
});
