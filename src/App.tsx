import { Errored, Loading } from "solid-js";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PreferencesProvider, usePreferences } from "./i18n/preferences";
import { Router } from "./router";

const SkipLink = () => {
  const { t } = usePreferences();
  return (
    <a class="skip-link" href="#main">
      {t().skip}
    </a>
  );
};

export const App = () => (
  <PreferencesProvider>
    <Router>
      {(props) => (
        <>
          <SkipLink />
          <Header />
          <main id="main" tabindex="-1">
            <Errored
              fallback={(err, reset) => (
                <section class="container section">
                  <p class="t-label">Something went wrong</p>
                  <p class="t-small">{String(err())}</p>
                  <button class="button" type="button" onClick={reset}>
                    Retry
                  </button>
                </section>
              )}
            >
              <Loading fallback={<div class="page-loading" aria-busy="true" />}>
                {props.children}
              </Loading>
            </Errored>
          </main>
          <Footer />
        </>
      )}
    </Router>
  </PreferencesProvider>
);
