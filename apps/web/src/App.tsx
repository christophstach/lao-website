import { isServer } from '@solidjs/web';
import { RouterProvider } from '@tanstack/solid-router';
import { runWithOwner } from 'solid-js';

import { createAppRouter } from './router';

// The styles are inlined into the server-rendered <head> (Document.tsx). In development they are
// also imported here, so Vite's hot reload updates them.
if (import.meta.env.DEV) void import('./styles/global.css');

// On the client, instantiate the router at module level (outside any owned component scope so
// TanStack Router's hydration priming does not write signals inside an owned scope).
const clientRouter = isServer ? undefined : createAppRouter();

/** The router renders the page for the URL (`/`, `/ca`, `/en` or the 404) inside SiteLayout. */
export default function App() {
  const router = clientRouter ?? runWithOwner(null, () => createAppRouter());
  return <RouterProvider router={router} />;
}
