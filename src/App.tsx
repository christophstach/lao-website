import { SiteLayout } from './components/SiteLayout';
import { Router } from './router';

import './styles/global.css';

/** The router renders the page for the URL (`/`, `/es` or the 404) inside the site layout. */
export default function App() {
  return <Router>{(props) => <SiteLayout>{props.children}</SiteLayout>}</Router>;
}
