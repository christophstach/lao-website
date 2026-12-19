import { getRequestEvent, isServer } from '@solidjs/web';
import { createMemoryHistory, createRouter } from '@tanstack/solid-router';

import { NotFoundPage } from './pages/NotFoundPage';
import { routeTree } from './routeTree.gen';

const requestPath = (): string => {
  const rawUrl = getRequestEvent()?.request.url;
  if (rawUrl === undefined) return '/';
  const url = new URL(rawUrl);
  return `${url.pathname}${url.search}${url.hash}`;
};

/**
 * Creates a TanStack Solid Router instance. On the server (or in tests with an explicit
 * `initialPath`), uses memory history seeded with the request path; in the browser, uses
 * standard browser history.
 */
export function createAppRouter(initialPath?: string) {
  const history =
    initialPath === undefined
      ? isServer
        ? createMemoryHistory({ initialEntries: [requestPath()] })
        : undefined
      : createMemoryHistory({ initialEntries: [initialPath] });

  return createRouter({
    routeTree,
    defaultNotFoundComponent: NotFoundPage,
    ...(history === undefined ? {} : { history }),
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;

declare module '@tanstack/solid-router' {
  interface Register {
    router: AppRouter;
  }
}
