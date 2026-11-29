import { SiteLayout } from './components/SiteLayout';
import { Router } from './router';

// The styles are inlined into the server-rendered <head> (Document.tsx). In development they are
// also imported here, so Vite's hot reload updates them.
if (import.meta.env.DEV) void import('./styles/global.css');

/** The router renders the page for the URL (`/`, `/en` or the 404) inside the site layout. */
export default function App() {
  return <Router>{(props) => <SiteLayout>{props.children}</SiteLayout>}</Router>;
}
